import json
import os
import subprocess
import sys
import time
import urllib.request
import zipfile

APP_ID = "d1r22lrw3eimqp"
BRANCH_NAME = "main"
REGION = "us-east-1"
DIST_DIR = os.path.join(os.path.dirname(__file__), "..", "dist")
ZIP_PATH = os.path.join(os.path.dirname(__file__), "amplify-bundle.zip")

print("1. Creating clean zip archive from dist/ ...")
if os.path.exists(ZIP_PATH):
    os.remove(ZIP_PATH)

with zipfile.ZipFile(ZIP_PATH, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(DIST_DIR):
        for file in files:
            file_path = os.path.join(root, file)
            arcname = os.path.relpath(file_path, DIST_DIR)
            zipf.write(file_path, arcname)
            print(f"   + {arcname}")

print(f"Zip created ({os.path.getsize(ZIP_PATH)} bytes)")

print("2. Requesting Amplify deployment URL ...")
res = subprocess.run([
    "aws", "amplify", "create-deployment",
    "--app-id", APP_ID,
    "--branch-name", BRANCH_NAME,
    "--region", REGION,
    "--output", "json"
], capture_output=True, text=True, check=True)

deploy_data = json.loads(res.stdout)
job_id = deploy_data["jobId"]
upload_url = deploy_data["zipUploadUrl"]
print(f"   Job ID: {job_id}")

print("3. Uploading zip bundle to Amplify S3 ...")
with open(ZIP_PATH, 'rb') as f:
    zip_bytes = f.read()

req = urllib.request.Request(
    upload_url,
    data=zip_bytes,
    headers={
        'Content-Type': 'application/zip',
        'Content-Length': str(len(zip_bytes)),
    },
    method='PUT'
)

with urllib.request.urlopen(req) as resp:
    print(f"   Upload response code: {resp.status}")

print("4. Triggering start-deployment ...")
subprocess.run([
    "aws", "amplify", "start-deployment",
    "--app-id", APP_ID,
    "--branch-name", BRANCH_NAME,
    "--job-id", job_id,
    "--region", REGION,
    "--no-cli-pager"
], check=True)

print("5. Polling deployment status ...")
for attempt in range(20):
    time.sleep(3)
    status_res = subprocess.run([
        "aws", "amplify", "get-job",
        "--app-id", APP_ID,
        "--branch-name", BRANCH_NAME,
        "--job-id", job_id,
        "--region", REGION,
        "--query", "job.summary.status",
        "--output", "text"
    ], capture_output=True, text=True, check=True)
    
    status = status_res.stdout.strip()
    print(f"   Status: {status} (attempt {attempt + 1})")
    if status in ("SUCCEED", "FAILED", "CANCELLED"):
        break

if status != "SUCCEED":
    print(f"Deployment failed with status: {status}")
    sys.exit(1)

print("\n[SUCCESS] Deployment SUCCEEDED!")
print(f"Live URL: https://{BRANCH_NAME}.{APP_ID}.amplifyapp.com")
