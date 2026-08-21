import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Compass, Sparkles, Activity, Maximize2 } from 'lucide-react';
import type { MoodWorld } from '../types/world';
import { getMoodTheme } from '../types/world';
import NarratorButton from './NarratorButton';
import AudioPlayer from './AudioPlayer';
import ZenModeModal from './ZenModeModal';

interface EnergyMeterProps {
  energy: number;
  mood: string;
}

function EnergyMeter({ energy, mood }: EnergyMeterProps) {
  const theme = getMoodTheme(mood);

  const getIntensityLabel = (val: number) => {
    if (val < 30) return 'Whispering Stillness';
    if (val < 50) return 'Gentle Reverie';
    if (val < 70) return 'Vibrant Resonance';
    if (val < 85) return 'Intense Surrealism';
    return 'Cosmic Crescendo';
  };

  return (
    <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] backdrop-blur-sm space-y-2.5 max-w-sm">
      <div className="flex justify-between items-center text-xs font-mono">
        <span className="flex items-center gap-1.5 uppercase tracking-wider text-white/40 text-[10px]">
          <Activity className="w-3 h-3 text-white/40" />
          Emotional Intensity
        </span>
        <span className={`${theme.accentText} font-semibold text-[11px]`}>
          {getIntensityLabel(energy)} ({energy}/100)
        </span>
      </div>

      <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden p-[1px]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(5, energy)}%` }}
          transition={{ duration: 1.4, ease: 'easeOut', delay: 0.6 }}
          className="h-full rounded-full"
          style={{ background: theme.energyGradient }}
        />
      </div>
    </div>
  );
}

interface TodaysWorldProps {
  world: MoodWorld;
}

export default function TodaysWorld({ world }: TodaysWorldProps) {
  const [copied, setCopied] = useState(false);
  const [zenOpen, setZenOpen] = useState(false);
  const theme = getMoodTheme(world.mood);

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const handleCopy = () => {
    const textToShare = `"${world.title}" (${world.mood})\n\n${world.story}\n\n— "${world.quote}"\n\nGenerated autonomously by Moodscape`;
    navigator.clipboard.writeText(textToShare).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    });
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="space-y-8 sm:space-y-10"
    >
      {/* Date & Context Header */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-white/30" />
            <span className="text-[11px] uppercase tracking-[0.25em] text-white/40 font-mono">
              {formatDate(world.date)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <AudioPlayer mood={world.mood} />
          </div>
        </div>

        {/* Dynamic Mood & Theme Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold ${theme.pillBg} border ${theme.pillBorder} ${theme.pillText} glass-pill shadow-sm`}
          >
            <span className="text-sm">{world.emoji}</span>
            {world.mood}
          </span>

          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs text-white/60 bg-white/[0.03] border border-white/[0.06] glass-pill">
            <span className="w-1.5 h-1.5 rounded-full bg-white/25 inline-block mr-0.5" />
            {world.atmosphere}
          </span>

          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs text-white/45 bg-white/[0.02] border border-white/[0.04] glass-pill">
            {world.theme}
          </span>
        </div>
      </div>

      {/* Main World Title */}
      <motion.h2
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.7 }}
        className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-[4rem] leading-[1.08] tracking-tight text-white font-normal drop-shadow-sm"
      >
        {world.title}
      </motion.h2>

      {/* The Story */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.7 }}
        className="max-w-2xl sm:max-w-3xl"
      >
        <p className="text-base sm:text-lg md:text-[1.125rem] leading-[1.85] text-slate-200/75 font-light tracking-wide">
          {world.story}
        </p>
      </motion.div>

      {/* Quote Pullout Card */}
      <motion.blockquote
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.7, duration: 0.6 }}
        className={`relative p-5 sm:p-6 rounded-2xl bg-white/[0.02] border-l-4 ${theme.quoteBorder} border border-white/[0.04] backdrop-blur-md max-w-2xl`}
      >
        <Sparkles className={`w-4 h-4 ${theme.accentText} opacity-40 mb-2`} />
        <p className="font-serif text-lg sm:text-xl md:text-2xl italic leading-relaxed text-white/90">
          "{world.quote}"
        </p>
      </motion.blockquote>

      {/* Energy Meter & Interactive Action Controls */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.85, duration: 0.5 }}
        className="flex flex-wrap items-center justify-between gap-4 pt-2"
      >
        <EnergyMeter energy={world.energy} mood={world.mood} />

        <div className="flex flex-wrap items-center gap-2">
          {/* Narrator Voice */}
          <NarratorButton
            title={world.title}
            story={world.story}
            quote={world.quote}
            mood={world.mood}
          />

          {/* Immersion Zen Mode */}
          <button
            onClick={() => setZenOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono text-white/60 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] hover:border-white/[0.15] transition-all cursor-pointer active:scale-95"
            title="Open distraction-free fullscreen reading mode"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Immersion</span>
          </button>

          {/* Share */}
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono text-white/60 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] hover:border-white/[0.15] transition-all cursor-pointer active:scale-95"
            title="Copy this world to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>
      </motion.div>

      {/* Immersion Zen Mode Modal */}
      <ZenModeModal isOpen={zenOpen} onClose={() => setZenOpen(false)} world={world} />
    </motion.section>
  );
}
