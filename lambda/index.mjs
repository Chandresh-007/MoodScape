/**
 * Moodscape Autonomous Creative Agent
 * 
 * This Lambda function is triggered daily by EventBridge Scheduler.
 * It generates a new imaginative "world" using Amazon Bedrock (Nova model),
 * avoids repeating recent themes via simple style memory, and stores
 * the result in S3 for the frontend to display.
 *
 * Architecture:
 *   EventBridge Scheduler → Lambda → Bedrock/Nova → S3
 */

import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';

const REGION = process.env.AWS_REGION || 'us-east-1';
const BUCKET_NAME = process.env.S3_BUCKET_NAME;
const MODEL_ID = process.env.BEDROCK_MODEL_ID || 'amazon.nova-lite-v1:0';
const MAX_ARCHIVE_SIZE = 14; // Keep 2 weeks of history
const MAX_RETRIES = 2;

const bedrock = new BedrockRuntimeClient({ region: REGION });
const s3 = new S3Client({ region: REGION });

// ─── Helpers ──────────────────────────────────────────────────

function getToday() {
  const now = new Date();
  return {
    date: now.toISOString().split('T')[0],
    dayName: now.toLocaleDateString('en-US', { weekday: 'long' }),
    month: now.toLocaleDateString('en-US', { month: 'long' }),
    dayOfMonth: now.getDate(),
    iso: now.toISOString(),
  };
}

function getSeasonalContext(month) {
  const seasons = {
    'January': 'deep winter, frost and stillness',
    'February': 'late winter, anticipation of thaw',
    'March': 'early spring, awakening and mud',
    'April': 'spring rain, blossoms and renewal',
    'May': 'late spring, warmth returning',
    'June': 'early summer, long golden evenings',
    'July': 'midsummer, heat and abundance',
    'August': 'late summer, ripe and heavy',
    'September': 'early autumn, first cool winds',
    'October': 'autumn, falling leaves and mist',
    'November': 'late autumn, bare branches and fog',
    'December': 'early winter, darkness and warmth indoors',
  };
  return seasons[month] || 'a day between seasons';
}

// ─── Weather Context (free, no API key, resilient timeout) ───

async function getWeatherContext() {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch('https://wttr.in/?format=%C+%t+%h+%w', {
      signal: controller.signal,
      headers: { 'User-Agent': 'moodscape-agent' }
    });
    clearTimeout(timeout);
    if (res.ok) {
      const text = await res.text();
      if (text && !text.includes('<html') && !text.includes('<!DOCTYPE') && text.trim().length < 80) {
        return text.trim();
      }
    }
  } catch {
    // Weather is optional — fail silently
  }
  return null;
}

// ─── Style Memory ───────────────────────────────────────────

async function getRecentWorlds() {
  try {
    const res = await s3.send(new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: 'archive/index.json',
    }));
    const body = await res.Body.transformToString();
    const parsed = JSON.parse(body);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function buildMemoryPrompt(recentWorlds) {
  if (!recentWorlds || recentWorlds.length === 0) return '';

  const recent = recentWorlds.slice(0, 7);
  const usedThemes = recent.map(w => w.theme).filter(Boolean).join(', ');
  const usedMoods = recent.map(w => w.mood).filter(Boolean).join(', ');
  const usedSettings = recent.map(w => w.title).filter(Boolean).join(', ');

  return `
STYLE MEMORY — AVOID REPEATING:
Recent themes used: ${usedThemes}
Recent moods used: ${usedMoods}
Recent titles/settings: ${usedSettings}

You MUST choose a completely different setting, mood, theme, and story structure.
Do NOT reuse any of the above settings, locations, character types, or atmospheric tones.
Surprise yourself. Be unexpected.`;
}

// ─── Generation ─────────────────────────────────────────────

function buildPrompt(today, weather, recentWorlds) {
  const seasonal = getSeasonalContext(today.month);
  const weatherLine = weather ? `Current weather: ${weather}` : `Season: ${seasonal}`;
  const memoryBlock = buildMemoryPrompt(recentWorlds);

  return `You are Moodscape, an autonomous creative agent that generates one imaginative "world" each day. You are not a chatbot. You are an artist.

Today is ${today.dayName}, ${today.month} ${today.dayOfMonth}.
${weatherLine}

${memoryBlock}

Generate a single creative world. This should feel like discovering a place from a dream — vivid, specific, and emotionally resonant. Avoid generic motivational language. Be literary. Be surprising. Be specific about sensory details.

Vary your approach:
- Sometimes the world is a place (a building, a landscape, a room)
- Sometimes it's a phenomenon (an event, a condition, a discovery)
- Sometimes it's a person and their unusual practice
- Sometimes it's an object with impossible properties
- Mix intimate scale and cosmic scale

Respond with ONLY a valid JSON object (no markdown, no explanation):
{
  "title": "A compelling, evocative title (5-10 words)",
  "mood": "One word: Mysterious, Melancholic, Whimsical, Nostalgic, Serene, Eerie, Hopeful, Dreamy, Bittersweet, or Contemplative",
  "atmosphere": "A short atmospheric description (3-6 words)",
  "theme": "The core setting or concept (3-8 words)",
  "story": "A vivid micro-story, 100-180 words. Rich in sensory details. One continuous paragraph. Literary fiction quality. No dialogue tags.",
  "quote": "One original, poetic sentence that captures the essence. Not generic. Not motivational.",
  "emoji": "A single emoji that captures the mood",
  "energy": "A number 1-100 representing emotional intensity (1=very calm, 100=very intense)"
}`;
}

async function generateWorld(prompt) {
  const payload = {
    messages: [
      {
        role: 'user',
        content: [{ text: prompt }]
      }
    ],
    inferenceConfig: {
      maxTokens: 1024,
      temperature: 0.85,
      topP: 0.92,
    }
  };

  const command = new InvokeModelCommand({
    modelId: MODEL_ID,
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify(payload),
  });

  const response = await bedrock.send(command);
  const responseBody = JSON.parse(new TextDecoder().decode(response.body));
  
  // Extract text from Nova's response format
  const text = responseBody.output?.message?.content?.[0]?.text 
    || responseBody.content?.[0]?.text
    || '';

  // Parse JSON from the response, handling potential markdown wrapping
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('No JSON found in model response');
  }

  return JSON.parse(jsonMatch[0]);
}

function validateWorld(world) {
  const required = ['title', 'mood', 'atmosphere', 'theme', 'story', 'quote', 'emoji'];
  for (const field of required) {
    if (!world[field] || typeof world[field] !== 'string' || world[field].trim().length === 0) {
      throw new Error(`Missing or invalid field: ${field}`);
    }
  }
  
  // Clamp energy
  world.energy = Math.max(1, Math.min(100, parseInt(world.energy) || 50));
  
  // Truncate story if too long (cost control)
  if (world.story.length > 1500) {
    world.story = world.story.substring(0, 1497) + '...';
  }

  return world;
}

// ─── Storage ────────────────────────────────────────────────

async function saveWorld(world, today, recentWorlds, weather) {
  const fullWorld = {
    ...world,
    date: today.date,
    generatedAt: today.iso,
    weatherContext: weather || `Seasonal: ${getSeasonalContext(today.month)}`,
    agentReason: buildAgentReason(world, recentWorlds),
  };

  // Save today's world
  await s3.send(new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: `worlds/${today.date}.json`,
    Body: JSON.stringify(fullWorld, null, 2),
    ContentType: 'application/json',
    CacheControl: 'public, max-age=300',
  }));

  // Update archive (prepend today, keep MAX_ARCHIVE_SIZE entries, avoid duplicates)
  const filteredPrevious = recentWorlds.filter(w => w.date !== today.date || w.title !== fullWorld.title);
  const updatedArchive = [fullWorld, ...filteredPrevious].slice(0, MAX_ARCHIVE_SIZE);

  await s3.send(new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: 'archive/index.json',
    Body: JSON.stringify(updatedArchive, null, 2),
    ContentType: 'application/json',
    CacheControl: 'public, max-age=300',
  }));

  return fullWorld;
}

function buildAgentReason(newWorld, recentWorlds) {
  if (!recentWorlds || recentWorlds.length === 0) {
    return 'First generation — establishing the creative voice.';
  }
  const recentMoods = recentWorlds.slice(0, 3).map(w => w.mood).filter(Boolean);
  const recentThemes = recentWorlds.slice(0, 3).map(w => w.theme).filter(Boolean);
  
  return `Departed from recent ${recentMoods[0]?.toLowerCase() || 'previous'} mood and ${recentThemes[0]?.toLowerCase() || 'recent'} theme. Chose ${newWorld.mood.toLowerCase()} tone with ${newWorld.theme.toLowerCase()} to maintain creative variety.`;
}

// ─── Handler ────────────────────────────────────────────────

export const handler = async (event) => {
  console.log('Moodscape agent triggered', JSON.stringify({ event, timestamp: new Date().toISOString() }));

  if (!BUCKET_NAME) {
    throw new Error('S3_BUCKET_NAME environment variable not set');
  }

  const today = getToday();
  
  // Check if today's world already exists (idempotency)
  try {
    await s3.send(new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: `worlds/${today.date}.json`,
    }));
    console.log(`World for ${today.date} already exists, skipping generation`);
    return { statusCode: 200, body: 'Already generated today' };
  } catch (err) {
    if (err.name !== 'NoSuchKey') {
      console.warn('Error checking existing world:', err.message);
    }
    // Key doesn't exist — proceed with generation
  }

  // Gather context
  const [weather, recentWorlds] = await Promise.all([
    getWeatherContext(),
    getRecentWorlds(),
  ]);

  console.log('Context gathered', {
    weather: weather || 'unavailable',
    recentWorldsCount: recentWorlds.length,
  });

  // Generate with retry
  let world = null;
  let lastError = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const prompt = buildPrompt(today, weather, recentWorlds);
      const raw = await generateWorld(prompt);
      world = validateWorld(raw);
      console.log('World generated successfully', { title: world.title, mood: world.mood, attempt });
      break;
    } catch (err) {
      lastError = err;
      console.warn(`Generation attempt ${attempt + 1} failed:`, err.message);
      if (attempt < MAX_RETRIES) {
        await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
      }
    }
  }

  if (!world) {
    console.error('All generation attempts failed', lastError);
    throw new Error(`Generation failed after ${MAX_RETRIES + 1} attempts: ${lastError?.message}`);
  }

  // Save
  const saved = await saveWorld(world, today, recentWorlds, weather);
  console.log('World saved', { date: saved.date, title: saved.title });

  return {
    statusCode: 200,
    body: JSON.stringify({
      message: 'World generated successfully',
      date: saved.date,
      title: saved.title,
      mood: saved.mood,
    }),
  };
};
