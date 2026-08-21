# Weekend Creative Agent Challenge: MoodScape 🌙

**#agents**

> An always-on autonomous creative agent that writes imaginative micro-worlds every 6 hours — no buttons, no prompts, no human in the loop. Just pure machine imagination running on AWS.

[![Live App](https://img.shields.io/badge/🌐_Live_App-Amplify-purple?style=for-the-badge)](https://main.d1r22lrw3eimqp.amplifyapp.com)
[![Bedrock](https://img.shields.io/badge/Amazon_Bedrock-Nova_Lite-blue?style=for-the-badge)](https://aws.amazon.com/bedrock/)
[![Lambda](https://img.shields.io/badge/AWS_Lambda-Node.js_20.x-orange?style=for-the-badge)](https://aws.amazon.com/lambda/)

---

## 🎯 Vision & What It Does

Most AI apps wait for you to click "Generate." MoodScape doesn't.

**The problem:** Creative AI tools are reactive — they only work when a human asks them to. That's not autonomy. That's a fancy text box.

**The solution:** MoodScape is a fully autonomous creative agent that wakes up **4 times a day** (every 6 hours), writes a brand-new imaginative "world" — complete with a vivid micro-story, poetic quote, emotional energy score, and atmospheric mood — then goes back to sleep. When you open the website, today's world is already there, waiting.

**What makes it actually autonomous:**
- 🧠 **Style Memory** — The agent reads its own past creations from S3 and deliberately avoids repeating themes, moods, and settings. It pivots creatively on its own.
- 🌤️ **Environmental Awareness** — It pulls real-time weather data and seasonal context to influence its creative output. A foggy morning produces different art than a blazing afternoon.
- 🔄 **Zero Human Intervention** — From EventBridge trigger to S3 storage, the entire pipeline runs without a single human click. Ever.
- 🎨 **10 Dynamic Mood Themes** — The frontend transforms its entire visual identity (colors, lighting, ambient orbs) based on the AI-generated mood.

---

## 🔧 How I Built It

**The build was a 48-hour sprint.** Here's the journey:

**Day 1 — Architecture & Lambda Agent**
Started with the core question: *What's the minimum set of AWS services that can run a truly autonomous agent?* Landed on just 4: EventBridge, Lambda, Bedrock, and S3. No API Gateway, no DynamoDB, no Cognito. The Lambda function became the brain — it reads its own history, builds a structured prompt with anti-repetition constraints, calls Bedrock Nova Lite, validates the JSON response, and stores everything in S3.

**Day 2 — Frontend & Polish**
Built a React + TypeScript + Vite frontend with Tailwind CSS. The big design decision was making the UI *feel alive* without any user interaction — ambient background orbs, mood-reactive color palettes, and a live countdown to the next autonomous run. Added an AWS Architecture Inspector modal so judges can see the actual cloud infrastructure, raw S3 payloads, and simulated CloudWatch logs right in the browser.

**Key Decisions:**
- **Nova Lite over Claude/Titan** — Cheapest Bedrock model with surprisingly good creative writing. Kept prompts compact (~512 tokens) to minimize cost across 4 daily runs.
- **S3 as the only data store** — No database needed. Each world is a JSON file keyed by time slot. The archive index is just another JSON file. Simple, cheap, effective.
- **Time-slot keying** — S3 keys use `worlds/YYYY-MM-DDThh.json` format so each 6-hour cycle produces a unique artifact without collisions.

**Challenges:**
- Getting Nova Lite to consistently return valid JSON required careful prompt engineering and a retry mechanism with exponential backoff.
- Balancing creative variety against the style memory — too aggressive and the agent ignores context, too conservative and worlds start feeling templated.

---

## ☁️ AWS Services & Architecture

```
Amazon EventBridge ─── cron(0 */6 * * ? *) ── 4×/day
        │
        ▼
AWS Lambda (Node.js 20.x, 256MB, ~2.2s avg)
        │
        ├── Reads S3: archive/index.json (Style Memory)
        ├── Fetches weather context (wttr.in)
        │
        ▼
Amazon Bedrock (Nova Lite v1:0, 512 max tokens)
        │
        ▼
Amazon S3 (worlds/*.json + archive/index.json)
        │
        ▼
AWS Amplify (React SPA, global CDN)
```

| Service | Role | Cost Impact |
|---------|------|-------------|
| **Amazon EventBridge** | Cron trigger every 6 hours | Free tier |
| **AWS Lambda** | Agent runtime — memory, reasoning, storage orchestration | Free tier (4 invocations/day × ~2.2s) |
| **Amazon Bedrock (Nova Lite)** | Creative text generation with structured JSON output | ~512 tokens × 4 runs/day |
| **Amazon S3** | Persistent storage for worlds + archive (~4.5 KB total) | Free tier |
| **AWS Amplify** | Static hosting with SPA routing + global CDN | Free tier |

**Total additional services: 0.** No DynamoDB, no API Gateway, no Cognito, no Step Functions, no ECS.

---

## 📚 What I Learned

1. **Autonomy ≠ Complexity.** You can build a genuinely autonomous agent with just 4 AWS services. The hard part isn't the infrastructure — it's designing the agent's decision-making loop (style memory, anti-repetition, environmental context) so it produces meaningfully different output each cycle.

2. **S3 is an underrated agent memory store.** For simple agents that don't need queries or transactions, JSON files in S3 are faster to build, cheaper to run, and easier to debug than any database.

3. **Prompt compactness matters at scale.** When your agent runs 4×/day instead of once, every token counts. Cutting the prompt from ~1K to ~512 tokens while maintaining creative quality was a real exercise in prompt engineering discipline.

4. **The frontend IS the proof.** An autonomous agent without a visible trail of evidence is just a cron job. The live countdown, style memory graph, and raw S3 payload inspector make the autonomy tangible and inspectable.

---

## 🔗 Links

| | |
|---|---|
| 🌐 **Live App** | [https://main.d1r22lrw3eimqp.amplifyapp.com](https://main.d1r22lrw3eimqp.amplifyapp.com) |
| 📦 **Repository** | [https://github.com/Chandresh-007/MoodScape](https://github.com/Chandresh-007/MoodScape) |

---

*Built for the [AWS Builder Center "Set Your Creative App Free" Weekend Challenge](https://community.aws/builder-center).*
