# 🌙 Moodscape — Autonomous Creative Agent

> **An always-on autonomous creative agent built with Amazon Bedrock & Amazon Nova Lite for the AWS Builder Center "Set Your Creative App Free" Challenge.**

[![Live Web App](https://img.shields.io/badge/AWS%20Amplify-Live%20App-purple?style=for-the-badge&logo=aws-amplify)](https://main.d1r22lrw3eimqp.amplifyapp.com)
[![Amazon Bedrock](https://img.shields.io/badge/Amazon%20Bedrock-Nova%20Lite%20v1%3A0-blue?style=for-the-badge&logo=amazonaws)](https://aws.amazon.com/bedrock/)
[![AWS Lambda](https://img.shields.io/badge/AWS%20Lambda-Node.js%2020.x-orange?style=for-the-badge&logo=aws-lambda)](https://aws.amazon.com/lambda/)
[![Amazon S3](https://img.shields.io/badge/Amazon%20S3-Prefix--Restricted-green?style=for-the-badge&logo=amazon-s3)](https://aws.amazon.com/s3/)

---

## 🌐 Live Production URL

### 👉 **[https://main.d1r22lrw3eimqp.amplifyapp.com](https://main.d1r22lrw3eimqp.amplifyapp.com)**

---

## 🌟 Core Concept

Moodscape is **not a manual chatbot** and contains **no "Generate" button**.

Every morning at dawn (`07:00 IST` / `01:30 UTC`), an **Amazon EventBridge Scheduler** autonomously triggers an **AWS Lambda** agent. The agent:
1. **Reads Style Memory:** Inspects recently generated worlds from **Amazon S3** (`archive/index.json`) to enforce anti-repetition.
2. **Gathers Context:** Obtains local weather and seasonal atmospheric readings.
3. **Pivots Creatively:** Prompts **Amazon Bedrock (Amazon Nova Lite)** to synthesize a brand-new imaginative world with rich sensory prose, a poetic reflection, and an emotional intensity score.
4. **Persists Output:** Stores the output directly into Amazon S3.
5. **Zero-Click Delivery:** When the user opens the website later, today's world is already created, loaded, and waiting.

---

## 🏗️ Architecture

```
Amazon EventBridge (cron: 30 1 * * ? *)
          │
          ▼ [Scheduled Event (detail-type: Scheduled Event, source: aws.events)]
AWS Lambda (moodscape-agent, Node.js 20.x, 256MB)
          │
          ├──> 1. Reads S3 archive (archive/index.json) for Style Memory
          ├──> 2. Gathers local weather context (wttr.in)
          │
          ▼ [Structured prompt with anti-repetition constraint]
Amazon Bedrock (amazon.nova-lite-v1:0 in us-east-1)
          │
          ▼ [Structured creative world JSON]
AWS Lambda (Validation & Clamping)
          │
          ├──> Stores to S3: worlds/YYYY-MM-DD.json
          └──> Updates S3: archive/index.json
          │
          ▼
AWS Amplify Frontend (React + Vite + TypeScript + Tailwind CSS)
```

---

## 🛡️ Minimum AWS Services & Free Tier Hard Rule

- **Amazon S3:** ~4.5 KB total footprint; public ACLs blocked; read access strictly restricted to `worlds/*` and `archive/*` prefixes.
- **AWS Lambda:** 1 scheduled execution/day (~2.5s duration); 256MB memory.
- **Amazon EventBridge:** 1 recurring cron rule.
- **Amazon Bedrock (Nova Lite):** Token-efficient generation (~1K tokens/day).
- **AWS Amplify:** Global CDN hosting with SPA rewrite rules.
- **0 Unnecessary Services:** No DynamoDB, API Gateway, Cognito, RDS, ECS, OpenSearch, or Step Functions.

---

## 🎨 Standout Features

- **Dynamic Atmosphere & Mood Lighting:** 10 responsive theme palettes (`Whimsical`, `Mysterious`, `Melancholic`, `Serene`, `Nostalgic`, `Eerie`, `Hopeful`, `Dreamy`, `Bittersweet`, `Contemplative`) that transform lighting, glowing orbs, and borders.
- **In-Browser Generative Soundscape:** Web Audio API synthesizer generating calming drones and pentatonic wind chimes tuned to the active mood.
- **AI Storyteller Narrator:** Browser Web Speech API voice reader with animated speech waves.
- **AWS Cloud Inspector:** Interactive in-app modal showcasing the 5-node cloud diagram, next-dawn countdown timer, raw S3 JSON payload, and CloudWatch logs trace.
- **Style Memory Visualizer:** Visual flow showing how the agent pivoted from previous motifs.
- **Fullscreen Immersion Mode:** Distraction-free cinematic reading experience.

---

## 🚀 Local Development

```bash
# 1. Clone repository
git clone https://github.com/YOUR_USERNAME/moodscape.git
cd moodscape

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Set VITE_S3_BASE_URL=https://moodscape-worlds-135100771834.s3.us-east-1.amazonaws.com

# 4. Start local development server
npm run dev
```

---

## 📄 License

MIT
