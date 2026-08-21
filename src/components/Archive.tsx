import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, History, Sparkles } from 'lucide-react';
import type { MoodWorld } from '../types/world';
import { getMoodTheme } from '../types/world';

interface ArchiveProps {
  worlds: MoodWorld[];
}

function ArchiveCard({ world, index }: { world: MoodWorld; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const theme = getMoodTheme(world.mood);

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      return d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      className="group"
    >
      <div
        className={`rounded-2xl border ${
          expanded ? theme.cardBorder + ' bg-white/[0.035]' : 'border-white/[0.06] bg-white/[0.015]'
        } backdrop-blur-md transition-all duration-300 overflow-hidden`}
      >
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full text-left p-4 sm:p-5 flex items-start justify-between gap-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
          aria-expanded={expanded}
        >
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <span className="text-xl flex-shrink-0">{world.emoji}</span>
              <h4 className="font-serif text-lg sm:text-xl text-white/90 group-hover:text-white transition-colors truncate">
                {world.title}
              </h4>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/40 font-mono">
              <span>{formatDate(world.date)}</span>
              <span>·</span>
              <span className={`font-semibold ${theme.accentText}`}>
                {world.mood}
              </span>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline text-white/30 truncate max-w-[200px]">
                {world.atmosphere}
              </span>
            </div>
          </div>

          <div
            className={`p-2 rounded-full bg-white/[0.04] border border-white/[0.05] flex-shrink-0 transition-transform duration-300 ${
              expanded ? 'rotate-180 bg-white/[0.08]' : ''
            }`}
          >
            <ChevronDown className="w-3.5 h-3.5 text-white/50" />
          </div>
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="px-5 pb-5 pt-1 space-y-4 border-t border-white/[0.04]">
                <p className="text-sm sm:text-base leading-[1.8] text-white/70 font-light">
                  {world.story}
                </p>

                <blockquote
                  className={`border-l-2 ${theme.quoteBorder} pl-4 py-1 text-white/90`}
                >
                  <p className="font-serif text-sm sm:text-base italic">
                    "{world.quote}"
                  </p>
                </blockquote>

                <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-white/35 pt-2 border-t border-white/[0.03]">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-white/30" />
                    Theme: {world.theme}
                  </span>
                  <span>Emotional Energy: {world.energy}/100</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function Archive({ worlds }: ArchiveProps) {
  if (worlds.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.9, duration: 0.6 }}
      className="space-y-5"
    >
      <div className="flex items-center gap-3">
        <History className="w-4 h-4 text-white/30" />
        <h3 className="text-xs uppercase tracking-[0.25em] text-white/40 font-mono font-medium">
          Previous Worlds Archive ({worlds.length})
        </h3>
        <div className="h-px flex-1 bg-white/[0.06]" />
      </div>

      <div className="space-y-3">
        {worlds.map((world, i) => (
          <ArchiveCard key={`${world.date}-${world.title}`} world={world} index={i} />
        ))}
      </div>
    </motion.section>
  );
}
