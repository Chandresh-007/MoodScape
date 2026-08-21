import { motion } from 'framer-motion';
import { BrainCircuit, ArrowRight, Sparkles } from 'lucide-react';
import type { MoodWorld } from '../types/world';
import { getMoodTheme } from '../types/world';

interface AgentMemoryGraphProps {
  today: MoodWorld | null;
  archive: MoodWorld[];
}

export default function AgentMemoryGraph({ today, archive }: AgentMemoryGraphProps) {
  if (!today) return null;

  const previousWorld = archive && archive.length > 0 ? archive[0] : null;
  const todayTheme = getMoodTheme(today.mood);
  const prevTheme = previousWorld ? getMoodTheme(previousWorld.mood) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.9, duration: 0.6 }}
      className="p-5 sm:p-6 rounded-3xl bg-white/[0.02] border border-white/[0.07] backdrop-blur-md space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-4 h-4 text-violet-400" />
          <h4 className="text-xs uppercase tracking-[0.2em] text-white/70 font-mono font-semibold">
            Agent Style Memory & Autonomous Divergence
          </h4>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/20">
          Anti-Repetition Engine
        </span>
      </div>

      <p className="text-xs text-white/50 font-light leading-relaxed">
        The Lambda agent inspects the S3 archive before prompting Amazon Nova Lite, deliberately steering away from recently used settings, moods, and motifs to ensure fresh creative quality every day.
      </p>

      {/* Memory Evolution Flow */}
      {previousWorld && prevTheme ? (
        <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-center pt-2 font-mono">
          {/* Previous Memory Card */}
          <div className="sm:col-span-5 p-4 rounded-2xl bg-white/[0.015] border border-white/[0.05] space-y-2">
            <div className="flex justify-between items-center text-[10px] text-white/40">
              <span>PREVIOUS MEMORY</span>
              <span>{previousWorld.date}</span>
            </div>
            <p className="font-serif text-base text-white/80 truncate">
              {previousWorld.title}
            </p>
            <div className="flex flex-wrap gap-1.5 text-[10px]">
              <span className={`px-2 py-0.5 rounded-full ${prevTheme.pillBg} ${prevTheme.accentText}`}>
                {previousWorld.mood}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/5 text-white/50">
                {previousWorld.theme}
              </span>
            </div>
          </div>

          {/* Divergence Arrow */}
          <div className="sm:col-span-1 flex flex-col items-center justify-center py-2 text-white/30">
            <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0 text-violet-400" />
            <span className="text-[9px] text-violet-300/60 uppercase tracking-widest hidden sm:block mt-1">
              Pivot
            </span>
          </div>

          {/* Today's Evolved Generation */}
          <div className={`sm:col-span-5 p-4 rounded-2xl bg-white/[0.03] border ${todayTheme.cardBorder} space-y-2 shadow-lg`}>
            <div className="flex justify-between items-center text-[10px] text-emerald-400">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                TODAY'S ADAPTED WORLD
              </span>
              <span className="text-white/40">{today.date}</span>
            </div>
            <p className="font-serif text-base text-white font-medium truncate">
              {today.title}
            </p>
            <div className="flex flex-wrap gap-1.5 text-[10px]">
              <span className={`px-2 py-0.5 rounded-full ${todayTheme.pillBg} ${todayTheme.accentText} font-semibold`}>
                {today.mood}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-white/80">
                {today.theme}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className={`p-4 rounded-2xl bg-white/[0.02] border ${todayTheme.cardBorder} font-mono text-xs space-y-1`}>
          <span className="text-emerald-400 text-[10px] uppercase tracking-wider block">
            Phase 1: Voice Established
          </span>
          <p className="text-white font-serif text-base">{today.title}</p>
          <span className="text-white/40 text-[11px] block">
            Memory anchor stored in S3. Future daily generations will reference and diverge from this theme.
          </span>
        </div>
      )}
    </motion.div>
  );
}
