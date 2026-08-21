#!/bin/bash
# ═══════════════════════════════════════════════════════════
# Moodscape — AWS Infrastructure Deployment
# ═══════════════════════════════════════════════════════════
#
# This script creates the minimum AWS resources needed:
#   1. S3 bucket (prefix-restricted read for generated worlds only)
#   2. IAM role for Lambda
#   3. Lambda function
#   4. EventBridge Scheduler rule (every 6 hours — 4 runs/day)
#
# Prerequisites:
#   - AWS CLI configured with appropriate credentials
#   - Bedrock model access enabled for amazon.nova-lite-v1:0 in us-east-1
#
# Usage:
#   chmod +x deploy-aws.sh
#   ./deploy-aws.sh
# ═══════════════════════════════════════════════════════════

set -euo pipefail

# ─── Configuration ───────────────────────────────────────────
REGION="us-east-1"
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
BUCKET_NAME="moodscape-worlds-${ACCOUNT_ID}"
LAMBDA_NAME="moodscape-agent"
ROLE_NAME="moodscape-lambda-role"
SCHEDULER_NAME="moodscape-6h-trigger"
MODEL_ID="amazon.nova-lite-v1:0"

echo "═══════════════════════════════════════════════════════════"
echo "  Moodscape AWS Deployment"
echo "═══════════════════════════════════════════════════════════"
echo "  Region:     ${REGION}"
echo "  Account:    ${ACCOUNT_ID}"
echo "  Bucket:     ${BUCKET_NAME}"
echo "  Lambda:     ${LAMBDA_NAME}"
echo "  Model:      ${MODEL_ID}"
echo "  Schedule:   cron(0 */6 * * ? *) = every 6 hours (4x/day)"
echo "═══════════════════════════════════════════════════════════"
echo ""

# ─── Step 0: Verify Bedrock Model Access ────────────────────
echo "→ Verifying Amazon Bedrock model access..."
MODEL_CHECK=$(aws bedrock get-foundation-model \
  --model-identifier "${MODEL_ID}" \
  --region "${REGION}" \
  --query 'modelDetails.modelId' \
  --output text 2>/dev/null || echo "UNAVAILABLE")

if [ "$MODEL_CHECK" = "UNAVAILABLE" ]; then
  echo ""
  echo "  ✗ ERROR: Cannot access model '${MODEL_ID}' in ${REGION}."
  echo ""
  echo "  Please enable model access:"
  echo "    1. Go to AWS Console → Amazon Bedrock → Model access"
  echo "    2. Select region: ${REGION}"
  echo "    3. Enable access for 'Amazon Nova Lite'"
  echo "    4. Wait for access to be granted"
  echo "    5. Re-run this script"
  echo ""
  exit 1
fi
echo "  ✓ Model '${MODEL_ID}' is accessible in ${REGION}."
echo ""

# ─── Step 1: S3 Bucket ──────────────────────────────────────
echo "→ Creating S3 bucket..."
if aws s3api head-bucket --bucket "${BUCKET_NAME}" 2>/dev/null; then
  echo "  Bucket already exists, skipping creation."
else
  aws s3api create-bucket \
    --bucket "${BUCKET_NAME}" \
    --region "${REGION}"
  echo "  Bucket created."
fi

# Block broad public access at the account/bucket level,
# but allow the bucket policy below (which is prefix-restricted).
echo "→ Configuring bucket access controls..."
aws s3api put-public-access-block \
  --bucket "${BUCKET_NAME}" \
  --public-access-block-configuration \
  "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=false,RestrictPublicBuckets=false"

# Bucket policy: read access ONLY for worlds/ and archive/ prefixes.
# No other objects in the bucket are publicly accessible.
aws s3api put-bucket-policy \
  --bucket "${BUCKET_NAME}" \
  --policy "{
    \"Version\": \"2012-10-17\",
    \"Statement\": [
      {
        \"Sid\": \"AllowReadGeneratedWorlds\",
        \"Effect\": \"Allow\",
        \"Principal\": \"*\",
        \"Action\": \"s3:GetObject\",
        \"Resource\": [
          \"arn:aws:s3:::${BUCKET_NAME}/worlds/*\",
          \"arn:aws:s3:::${BUCKET_NAME}/archive/*\"
        ]
      }
    ]
  }"

# CORS: allow GET from any origin (frontend fetches these JSON files)
aws s3api put-bucket-cors \
  --bucket "${BUCKET_NAME}" \
  --cors-configuration '{
    "CORSRules": [{
      "AllowedOrigins": ["*"],
      "AllowedMethods": ["GET"],
      "AllowedHeaders": ["*"],
      "MaxAgeSeconds": 3600
    }]
  }'

echo "  ✓ Bucket configured: read access restricted to worlds/ and archive/ prefixes only."
echo ""

# ─── Step 2: IAM Role ───────────────────────────────────────
echo "→ Creating IAM role..."
ROLE_ARN=""
if aws iam get-role --role-name "${ROLE_NAME}" 2>/dev/null; then
  echo "  Role already exists, updating policy."
  ROLE_ARN=$(aws iam get-role --role-name "${ROLE_NAME}" --query 'Role.Arn' --output text)
else
  ROLE_ARN=$(aws iam create-role \
    --role-name "${ROLE_NAME}" \
    --assume-role-policy-document file://infra/trust-policy.json \
    --query 'Role.Arn' --output text)
  echo "  Role created: ${ROLE_ARN}"
  echo "  Waiting for role propagation..."
  sleep 10
fi

# Update inline policy (idempotent)
# Replace bucket placeholder in policy with actual bucket name
POLICY=$(cat infra/iam-policy.json | sed "s/moodscape-worlds-\*/${BUCKET_NAME}/g")
aws iam put-role-policy \
  --role-name "${ROLE_NAME}" \
  --policy-name "moodscape-policy" \
  --policy-document "${POLICY}"
echo "  ✓ IAM role and policy configured."
echo ""

# ─── Step 3: Lambda Function ────────────────────────────────
echo "→ Packaging Lambda..."
cd lambda
zip -j ../infra/lambda.zip index.mjs
cd ..
echo "  Lambda packaged."

echo "→ Deploying Lambda..."
if aws lambda get-function --function-name "${LAMBDA_NAME}" --region "${REGION}" 2>/dev/null; then
  aws lambda update-function-code \
    --function-name "${LAMBDA_NAME}" \
    --zip-file fileb://infra/lambda.zip \
    --region "${REGION}" \
    --no-cli-pager

  # Wait for update to complete
  aws lambda wait function-updated \
    --function-name "${LAMBDA_NAME}" \
    --region "${REGION}"

  aws lambda update-function-configuration \
    --function-name "${LAMBDA_NAME}" \
    --timeout 30 \
    --memory-size 256 \
    --environment "Variables={S3_BUCKET_NAME=${BUCKET_NAME},BEDROCK_MODEL_ID=${MODEL_ID}}" \
    --region "${REGION}" \
    --no-cli-pager
  echo "  Lambda updated."
else
  aws lambda create-function \
    --function-name "${LAMBDA_NAME}" \
    --runtime nodejs20.x \
    --handler index.handler \
    --role "${ROLE_ARN}" \
    --zip-file fileb://infra/lambda.zip \
    --timeout 30 \
    --memory-size 256 \
    --environment "Variables={S3_BUCKET_NAME=${BUCKET_NAME},BEDROCK_MODEL_ID=${MODEL_ID}}" \
    --region "${REGION}" \
    --no-cli-pager
  echo "  Lambda created."
fi

LAMBDA_ARN=$(aws lambda get-function \
  --function-name "${LAMBDA_NAME}" \
  --region "${REGION}" \
  --query 'Configuration.FunctionArn' --output text)
echo "  ✓ Lambda deployed: ${LAMBDA_ARN}"
echo ""

# ─── Step 4: EventBridge Scheduler ──────────────────────────
echo "→ Creating EventBridge schedule (every 6 hours)..."

# Every 6 hours: 00:00, 06:00, 12:00, 18:00 UTC
aws events put-rule \
  --name "${SCHEDULER_NAME}" \
  --schedule-expression "cron(0 */6 * * ? *)" \
  --state ENABLED \
  --description "Every-6-hour trigger for Moodscape autonomous world generation (4x/day at 00:00, 06:00, 12:00, 18:00 UTC)" \
  --region "${REGION}" \
  --no-cli-pager

# Grant EventBridge permission to invoke Lambda
aws lambda add-permission \
  --function-name "${LAMBDA_NAME}" \
  --statement-id "EventBridgeInvoke" \
  --action "lambda:InvokeFunction" \
  --principal "events.amazonaws.com" \
  --source-arn "arn:aws:events:${REGION}:${ACCOUNT_ID}:rule/${SCHEDULER_NAME}" \
  --region "${REGION}" \
  --no-cli-pager 2>/dev/null || echo "  Permission already exists."

# Set Lambda as target
aws events put-targets \
  --rule "${SCHEDULER_NAME}" \
  --targets "Id=MoodscapeAgent,Arn=${LAMBDA_ARN}" \
  --region "${REGION}" \
  --no-cli-pager

echo "  ✓ EventBridge schedule created: cron(0 */6 * * ? *) = every 6 hours (4x/day)."
echo ""

# ─── Step 5: Deployment Verification (single manual test) ───
echo "═══════════════════════════════════════════════════════════"
echo "  DEPLOYMENT VERIFICATION"
echo "  This is a one-time manual test invocation to confirm the"
echo "  end-to-end pipeline works. It will consume ONE Bedrock"
echo "  API call (~1K tokens) from challenge credits."
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "→ Running deployment verification invocation..."
aws lambda invoke \
  --function-name "${LAMBDA_NAME}" \
  --payload '{"source": "deployment-verification", "note": "One-time manual test to verify end-to-end pipeline after deployment"}' \
  --region "${REGION}" \
  --cli-binary-format raw-in-base64-out \
  /tmp/moodscape-verification-output.json \
  --no-cli-pager

echo ""
echo "  Verification response:"
cat /tmp/moodscape-verification-output.json
echo ""

# Verify the S3 object was created
TODAY=$(date -u +%Y-%m-%d)
S3_URL="https://${BUCKET_NAME}.s3.${REGION}.amazonaws.com"

echo ""
echo "→ Verifying S3 output..."
if aws s3api head-object --bucket "${BUCKET_NAME}" --key "worlds/${TODAY}.json" --region "${REGION}" 2>/dev/null; then
  echo "  ✓ Today's world exists in S3: worlds/${TODAY}.json"
else
  echo "  ✗ WARNING: Today's world not found in S3. Check Lambda logs."
fi

if aws s3api head-object --bucket "${BUCKET_NAME}" --key "archive/index.json" --region "${REGION}" 2>/dev/null; then
  echo "  ✓ Archive index exists in S3: archive/index.json"
else
  echo "  ✗ WARNING: Archive index not found in S3. Check Lambda logs."
fi

# ─── Done ────────────────────────────────────────────────────
echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  ✓ Deployment Complete!"
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "  S3 Base URL:  ${S3_URL}"
echo ""
echo "  Set this in your frontend .env:"
echo "    VITE_S3_BASE_URL=${S3_URL}"
echo ""
echo "  Verify today's world:"
echo "    curl ${S3_URL}/worlds/${TODAY}.json"
echo ""
echo "  View archive:"
echo "    curl ${S3_URL}/archive/index.json"
echo ""
echo "  Resources created:"
echo "    S3 Bucket:       ${BUCKET_NAME}"
echo "    Lambda:          ${LAMBDA_NAME}"
echo "    IAM Role:        ${ROLE_NAME}"
echo "    EventBridge:     ${SCHEDULER_NAME} (every 6 hours — 00:00, 06:00, 12:00, 18:00 UTC)"
echo "    Bedrock Model:   ${MODEL_ID}"
echo ""
echo "  S3 security:"
echo "    Public ACLs:     BLOCKED"
echo "    Public read:     RESTRICTED to worlds/* and archive/* prefixes only"
echo ""
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "  NOTE: If the old 'moodscape-daily-trigger' rule exists, you can remove it:"
echo "    aws events remove-targets --rule moodscape-daily-trigger --ids MoodscapeAgent --region ${REGION}"
echo "    aws events delete-rule --name moodscape-daily-trigger --region ${REGION}"
echo ""
