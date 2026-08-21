export interface MoodWorld {
  date: string;
  title: string;
  mood: string;
  atmosphere: string;
  theme: string;
  story: string;
  quote: string;
  emoji: string;
  energy: number;
  generatedAt?: string;
  weatherContext?: string;
  agentReason?: string;
  cycle?: number;
  scheduleInterval?: string;
}

export interface MoodscapeData {
  today: MoodWorld | null;
  archive: MoodWorld[];
  lastUpdated: string;
}

export interface MoodThemeConfig {
  name: string;
  bgGradient: string;
  accentText: string;
  secondaryText: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
  glowColor: string;
  glowOrb1: string;
  glowOrb2: string;
  energyGradient: string;
  cardBorder: string;
  quoteBorder: string;
}

export const MOOD_THEMES: Record<string, MoodThemeConfig> = {
  'Whimsical': {
    name: 'Whimsical',
    bgGradient: 'from-[#1a0525] via-[#100318] to-[#08010f]',
    accentText: 'text-fuchsia-300',
    secondaryText: 'text-pink-200/60',
    pillBg: 'bg-fuchsia-500/10',
    pillBorder: 'border-fuchsia-500/25',
    pillText: 'text-fuchsia-300',
    glowColor: 'rgba(217, 70, 239, 0.18)',
    glowOrb1: 'rgba(236, 72, 153, 0.22)',
    glowOrb2: 'rgba(168, 85, 247, 0.2)',
    energyGradient: 'linear-gradient(90deg, #ec4899 0%, #d946ef 50%, #c084fc 100%)',
    cardBorder: 'border-fuchsia-500/15',
    quoteBorder: 'border-fuchsia-400/50',
  },
  'Mysterious': {
    name: 'Mysterious',
    bgGradient: 'from-[#08061f] via-[#050314] to-[#020108]',
    accentText: 'text-violet-300',
    secondaryText: 'text-indigo-200/60',
    pillBg: 'bg-violet-500/10',
    pillBorder: 'border-violet-500/25',
    pillText: 'text-violet-300',
    glowColor: 'rgba(139, 92, 246, 0.18)',
    glowOrb1: 'rgba(129, 140, 248, 0.22)',
    glowOrb2: 'rgba(167, 139, 250, 0.18)',
    energyGradient: 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 50%, #a78bfa 100%)',
    cardBorder: 'border-violet-500/15',
    quoteBorder: 'border-violet-400/50',
  },
  'Melancholic': {
    name: 'Melancholic',
    bgGradient: 'from-[#06111f] via-[#030912] to-[#020408]',
    accentText: 'text-sky-300',
    secondaryText: 'text-slate-300/60',
    pillBg: 'bg-sky-500/10',
    pillBorder: 'border-sky-500/25',
    pillText: 'text-sky-300',
    glowColor: 'rgba(56, 189, 248, 0.16)',
    glowOrb1: 'rgba(59, 130, 246, 0.2)',
    glowOrb2: 'rgba(96, 165, 250, 0.15)',
    energyGradient: 'linear-gradient(90deg, #0284c7 0%, #38bdf8 50%, #7dd3fc 100%)',
    cardBorder: 'border-sky-500/15',
    quoteBorder: 'border-sky-400/50',
  },
  'Serene': {
    name: 'Serene',
    bgGradient: 'from-[#031c19] via-[#020f0d] to-[#010807]',
    accentText: 'text-emerald-300',
    secondaryText: 'text-teal-200/60',
    pillBg: 'bg-emerald-500/10',
    pillBorder: 'border-emerald-500/25',
    pillText: 'text-emerald-300',
    glowColor: 'rgba(16, 185, 129, 0.16)',
    glowOrb1: 'rgba(20, 184, 166, 0.2)',
    glowOrb2: 'rgba(52, 211, 153, 0.18)',
    energyGradient: 'linear-gradient(90deg, #059669 0%, #10b981 50%, #6ee7b7 100%)',
    cardBorder: 'border-emerald-500/15',
    quoteBorder: 'border-emerald-400/50',
  },
  'Nostalgic': {
    name: 'Nostalgic',
    bgGradient: 'from-[#231204] via-[#140a02] to-[#0a0501]',
    accentText: 'text-amber-300',
    secondaryText: 'text-amber-100/60',
    pillBg: 'bg-amber-500/10',
    pillBorder: 'border-amber-500/25',
    pillText: 'text-amber-300',
    glowColor: 'rgba(245, 158, 11, 0.18)',
    glowOrb1: 'rgba(251, 146, 60, 0.22)',
    glowOrb2: 'rgba(245, 158, 11, 0.18)',
    energyGradient: 'linear-gradient(90deg, #d97706 0%, #f59e0b 50%, #fcd34d 100%)',
    cardBorder: 'border-amber-500/15',
    quoteBorder: 'border-amber-400/50',
  },
  'Eerie': {
    name: 'Eerie',
    bgGradient: 'from-[#0b1411] via-[#060c0a] to-[#020504]',
    accentText: 'text-lime-300',
    secondaryText: 'text-zinc-300/60',
    pillBg: 'bg-lime-500/10',
    pillBorder: 'border-lime-500/25',
    pillText: 'text-lime-300',
    glowColor: 'rgba(132, 204, 22, 0.16)',
    glowOrb1: 'rgba(74, 222, 128, 0.18)',
    glowOrb2: 'rgba(163, 230, 53, 0.16)',
    energyGradient: 'linear-gradient(90deg, #65a30d 0%, #84cc16 50%, #bef264 100%)',
    cardBorder: 'border-lime-500/15',
    quoteBorder: 'border-lime-400/50',
  },
  'Hopeful': {
    name: 'Hopeful',
    bgGradient: 'from-[#051829] via-[#030e1a] to-[#01070d]',
    accentText: 'text-cyan-300',
    secondaryText: 'text-sky-200/60',
    pillBg: 'bg-cyan-500/10',
    pillBorder: 'border-cyan-500/25',
    pillText: 'text-cyan-300',
    glowColor: 'rgba(6, 182, 212, 0.18)',
    glowOrb1: 'rgba(56, 189, 248, 0.22)',
    glowOrb2: 'rgba(34, 211, 238, 0.2)',
    energyGradient: 'linear-gradient(90deg, #0891b2 0%, #06b6d4 50%, #67e8f9 100%)',
    cardBorder: 'border-cyan-500/15',
    quoteBorder: 'border-cyan-400/50',
  },
  'Dreamy': {
    name: 'Dreamy',
    bgGradient: 'from-[#19092c] via-[#0f041b] to-[#08020e]',
    accentText: 'text-purple-300',
    secondaryText: 'text-fuchsia-200/60',
    pillBg: 'bg-purple-500/10',
    pillBorder: 'border-purple-500/25',
    pillText: 'text-purple-300',
    glowColor: 'rgba(168, 85, 247, 0.2)',
    glowOrb1: 'rgba(192, 132, 252, 0.22)',
    glowOrb2: 'rgba(232, 121, 249, 0.18)',
    energyGradient: 'linear-gradient(90deg, #9333ea 0%, #a855f7 50%, #d8b4fe 100%)',
    cardBorder: 'border-purple-500/15',
    quoteBorder: 'border-purple-400/50',
  },
  'Bittersweet': {
    name: 'Bittersweet',
    bgGradient: 'from-[#240612] via-[#14030a] to-[#090104]',
    accentText: 'text-rose-300',
    secondaryText: 'text-rose-100/60',
    pillBg: 'bg-rose-500/10',
    pillBorder: 'border-rose-500/25',
    pillText: 'text-rose-300',
    glowColor: 'rgba(244, 63, 94, 0.18)',
    glowOrb1: 'rgba(251, 113, 133, 0.22)',
    glowOrb2: 'rgba(244, 63, 94, 0.18)',
    energyGradient: 'linear-gradient(90deg, #e11d48 0%, #f43f5e 50%, #fda4af 100%)',
    cardBorder: 'border-rose-500/15',
    quoteBorder: 'border-rose-400/50',
  },
  'Contemplative': {
    name: 'Contemplative',
    bgGradient: 'from-[#121318] via-[#0a0b0e] to-[#040506]',
    accentText: 'text-stone-300',
    secondaryText: 'text-stone-300/60',
    pillBg: 'bg-stone-500/10',
    pillBorder: 'border-stone-500/25',
    pillText: 'text-stone-300',
    glowColor: 'rgba(168, 162, 158, 0.16)',
    glowOrb1: 'rgba(214, 211, 209, 0.18)',
    glowOrb2: 'rgba(168, 162, 158, 0.15)',
    energyGradient: 'linear-gradient(90deg, #78716c 0%, #a8a29e 50%, #e7e5e4 100%)',
    cardBorder: 'border-stone-500/15',
    quoteBorder: 'border-stone-400/50',
  },
};

export const DEFAULT_THEME: MoodThemeConfig = {
  name: 'Default',
  bgGradient: 'from-[#0f111a] via-[#090a10] to-[#030406]',
  accentText: 'text-violet-300',
  secondaryText: 'text-slate-300/60',
  pillBg: 'bg-violet-500/10',
  pillBorder: 'border-violet-500/25',
  pillText: 'text-violet-300',
  glowColor: 'rgba(139, 92, 246, 0.16)',
  glowOrb1: 'rgba(129, 140, 248, 0.2)',
  glowOrb2: 'rgba(192, 132, 252, 0.18)',
  energyGradient: 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 50%, #c084fc 100%)',
  cardBorder: 'border-violet-500/15',
  quoteBorder: 'border-violet-400/50',
};

export function getMoodTheme(mood?: string): MoodThemeConfig {
  if (!mood) return DEFAULT_THEME;
  const key = Object.keys(MOOD_THEMES).find(k => mood.toLowerCase().includes(k.toLowerCase()));
  return key ? MOOD_THEMES[key] : DEFAULT_THEME;
}
