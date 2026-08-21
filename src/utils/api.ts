import type { MoodscapeData, MoodWorld } from '../types/world';

// In production, this points to the S3 bucket where Lambda stores generated worlds.
// For local development, we fallback to sample data.
const S3_BASE_URL = import.meta.env.VITE_S3_BASE_URL || '';

const SAMPLE_DATA: MoodscapeData = {
  today: {
    date: new Date().toISOString().split('T')[0],
    title: "The Celestial Tea House of Forgotten Dreams",
    mood: "Whimsical",
    atmosphere: "Veiled in twilight",
    theme: "A floating tea house",
    story: "Suspended above the verdure of an endless forest, the Celestial Tea House of Forgotten Dreams drifts on gossamer threads, its silken lanterns casting gentle, prismatic glows upon the trees below. Inside, the air is thick with the scent of jasmine and spiced chamomile, mingling with the distant murmur of unseen rivers. The walls, composed of translucent, iridescent material, ripple with the flow of the wind, reflecting the dreams of patrons long gone. Each table holds delicate teapots emitting steam that forms ephemeral, ghostly figures before dissipating. An ethereal tea mistress, draped in robes of moonlit silver, glides silently, refilling cups with a brew that induces memories not one's own—glimpses of lost loves and distant homelands, of laughter once shared and tears yet to come. Every sip transports the drinker to a world unremembered, yet intimately familiar, leaving them suspended between reality and reverie.",
    quote: "In the teacup's mist, dreams drift like whispers on the wind.",
    emoji: "🌙",
    energy: 65,
    generatedAt: new Date().toISOString(),
    weatherContext: "Clear, 22°C — gentle evening breeze",
    agentReason: "Departed from recent melancholic mood and ancient library in ruins theme. Chose whimsical tone with a floating tea house to maintain creative variety.",
    cycle: 2,
    scheduleInterval: '6h'
  },
  archive: [
    {
      date: (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().split('T')[0]; })(),
      title: "The Silent Hall of Echoing Whispers",
      mood: "Melancholic",
      atmosphere: "Haunted yet serene",
      theme: "Ancient library in ruins",
      story: "In the heart of a forgotten land, beneath a sky perpetually clear, lies the Silent Hall of Echoing Whispers. The air, thick with dust motes that float like tiny stars, carries an ethereal stillness. Once a grand library, now only broken columns and decaying tomes remain, their spines whispering secrets to those who linger long enough. Shelves, cracked and leaning, cradle books whose pages turn as if by a breath, revealing faded illustrations of lands long vanished. Each page rustles with the melancholic echo of laughter, sorrow, and stories of yore.",
      quote: "In the silent hall, each whisper tells a story only the wind remembers.",
      emoji: "📜",
      energy: 65,
      generatedAt: (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString(); })(),
      weatherContext: "Clear, +68°F 81%",
      agentReason: "First generation — establishing the creative voice.",
      cycle: 1,
      scheduleInterval: '6h'
    },
    {
      date: (() => { const d = new Date(); d.setDate(d.getDate() - 2); return d.toISOString().split('T')[0]; })(),
      title: "The Bookshop at the Edge of Forgetting",
      mood: "Nostalgic",
      atmosphere: "Warm amber afternoon",
      theme: "A secondhand bookshop with impossible shelves",
      story: "There's a bookshop in a city that may or may not be Prague where the shelves rearrange themselves at night. The owner, a man who speaks seven languages but writes in none, discovered long ago that certain books only exist when no one is looking for them. His most prized possession is a novel that rewrites its ending based on who holds it.",
      quote: "A book you've forgotten has a second chance to change your life.",
      emoji: "📚",
      energy: 58,
      generatedAt: (() => { const d = new Date(); d.setDate(d.getDate() - 2); return d.toISOString(); })(),
      weatherContext: "Partly cloudy, warm",
      agentReason: "Exploring literary spaces after two nature-focused worlds.",
      cycle: 3,
      scheduleInterval: '6h'
    }
  ],
  lastUpdated: new Date().toISOString()
};

export async function fetchMoodscapeData(): Promise<MoodscapeData> {
  if (!S3_BASE_URL) {
    // Development mode fallback
    return new Promise(resolve => {
      setTimeout(() => resolve(SAMPLE_DATA), 400);
    });
  }

  try {
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Fetch today's world
    let today: MoodWorld | null = null;
    try {
      const todayRes = await fetch(`${S3_BASE_URL}/worlds/${todayStr}.json?t=${Date.now()}`, {
        cache: 'no-cache'
      });
      if (todayRes.ok) {
        today = await todayRes.json();
      }
    } catch {
      console.warn('Could not fetch today\'s world, checking archive...');
    }

    // Fetch the archive index
    let archive: MoodWorld[] = [];
    try {
      const archiveRes = await fetch(`${S3_BASE_URL}/archive/index.json?t=${Date.now()}`, {
        cache: 'no-cache'
      });
      if (archiveRes.ok) {
        archive = await archiveRes.json();
      }
    } catch {
      console.warn('Could not fetch archive');
    }

    // If today exists, filter it out from previous worlds to prevent duplication
    if (today && archive.length > 0) {
      archive = archive.filter(w => w.title !== today?.title || w.date !== today?.date);
    } else if (!today && archive.length > 0) {
      today = archive[0];
      archive = archive.slice(1);
    }

    return {
      today,
      archive,
      lastUpdated: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error fetching moodscape data:', error);
    return SAMPLE_DATA;
  }
}
