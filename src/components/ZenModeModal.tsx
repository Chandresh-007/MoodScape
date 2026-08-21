import { motion, AnimatePresence } from 'framer-motion';
import { Minimize2, Sparkles, Compass } from 'lucide-react';
import type { MoodWorld } from '../types/world';
import { getMoodTheme } from '../types/world';
import NarratorButton from './NarratorButton';
import AudioPlayer from './AudioPlayer';

interface ZenModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  world: MoodWorld;
}

export default function ZenModeModal({ isOpen, onClose, world }: ZenModeModalProps) {
  const theme = getMoodTheme(world.mood);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 overflow-y-auto bg-black/95 backdrop-blur-2xl flex flex-col justify-between p-6 sm:p-12 md:p-20"
      >
        {/* Top Controls */}
        <div className="flex items-center justify-between max-w-4xl mx-auto w-full pb-6 border-b border-white/[0.06]">
          <div className="flex items-center gap-2 text-xs font-mono text-white/40 uppercase tracking-widest">
            <Compass className="w-3.5 h-3.5" />
            <span>Immersion Mode · {world.date}</span>
          </div>

          <div className="flex items-center gap-3">
            <AudioPlayer mood={world.mood} />
            <NarratorButton
              title={world.title}
              story={world.story}
              quote={world.quote}
              mood={world.mood}
            />
            <button
              onClick={onClose}
              className="p-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-white/60 hover:text-white transition-all cursor-pointer"
              title="Exit Immersion Mode (Esc)"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cinematic Content */}
        <div className="max-w-3xl mx-auto w-full py-12 sm:py-20 space-y-10 sm:space-y-14">
          <div className="space-y-4 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/[0.04] border border-white/[0.08]">
              <span>{world.emoji}</span>
              <span className={theme.accentText}>{world.mood}</span>
              <span className="text-white/30">·</span>
              <span className="text-white/60">{world.atmosphere}</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl text-white leading-[1.08] tracking-tight">
              {world.title}
            </h1>
          </div>

          <p className="text-lg sm:text-2xl leading-[1.8] text-slate-200/85 font-light tracking-wide">
            {world.story}
          </p>

          <blockquote
            className={`p-6 sm:p-8 rounded-3xl bg-white/[0.02] border-l-4 ${theme.quoteBorder} border border-white/[0.05] backdrop-blur-md`}
          >
            <Sparkles className={`w-5 h-5 ${theme.accentText} opacity-40 mb-3`} />
            <p className="font-serif text-xl sm:text-3xl italic leading-relaxed text-white">
              "{world.quote}"
            </p>
          </blockquote>
        </div>

        {/* Footer info */}
        <div className="max-w-4xl mx-auto w-full pt-6 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-white/30">
          <span>Moodscape Autonomous Creative Agent</span>
          <span>Theme: {world.theme} · Emotional Intensity: {world.energy}/100</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
