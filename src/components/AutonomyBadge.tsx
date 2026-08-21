import { Bot, Clock, CloudSun, Sparkles, Cpu } from 'lucide-react';
import { motion } from 'framer-motion';
import { getMoodTheme } from '../types/world';

interface AutonomyBadgeProps {
  generatedAt?: string;
  agentReason?: string;
  weatherContext?: string;
  mood?: string;
}

export default function AutonomyBadge({
  generatedAt,
  agentReason,
  weatherContext,
  mood,
}: AutonomyBadgeProps) {
  const theme = getMoodTheme(mood);

  const formatTime = (iso?: string) => {
    if (!iso) return 'Today at Dawn';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }) + ' · ' + d.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return 'Today at Dawn';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.6 }}
      className="space-y-4 pt-4 border-t border-white/[0.06]"
    >
      {/* Primary Autonomy Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span className="radar-dot absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
          <Bot className="w-3.5 h-3.5 text-emerald-300" />
          <span className="text-[11px] font-semibold tracking-wider uppercase text-white/80 font-mono">
            Generated Automatically
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono text-white/40 bg-white/[0.02] border border-white/[0.05]">
          <Cpu className="w-3 h-3 text-violet-400/80" />
          <span>Amazon Bedrock · Nova Lite</span>
        </div>
      </div>

      {/* Autonomous Context Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono">
        {/* Trigger time */}
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
          <Clock className="w-3.5 h-3.5 text-white/40 flex-shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-white/30 block">
              Scheduled Trigger
            </span>
            <span className="text-white/70 text-[11px] truncate block">
              {formatTime(generatedAt)}
            </span>
          </div>
        </div>

        {/* Weather / Atmospheric context */}
        {weatherContext && (
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
            <CloudSun className="w-3.5 h-3.5 text-amber-300/60 flex-shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-white/30 block">
                Atmosphere Context
              </span>
              <span className="text-white/70 text-[11px] truncate block">
                {weatherContext}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Agent Creative Direction & Memory */}
      {agentReason && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
          className={`p-4 rounded-2xl bg-white/[0.015] border ${theme.cardBorder} backdrop-blur-sm space-y-2`}
        >
          <div className="flex items-center gap-2">
            <Sparkles className={`w-3.5 h-3.5 ${theme.accentText}`} />
            <span className="text-[10px] font-mono uppercase tracking-widest text-white/40 font-semibold">
              Agent Creative Direction & Style Memory
            </span>
          </div>
          <p className="text-xs sm:text-[13px] text-white/60 leading-relaxed font-light italic pl-1">
            "{agentReason}"
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
