import { Bot, Clock, CloudSun, Sparkles, Cpu, Timer, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getMoodTheme } from '../types/world';

interface AutonomyBadgeProps {
  generatedAt?: string;
  agentReason?: string;
  weatherContext?: string;
  mood?: string;
  cycle?: number;
  scheduleInterval?: string;
}

/** Compute the next 6-hour UTC boundary (00:00, 06:00, 12:00, 18:00). */
function getNextRunDate(): Date {
  const now = new Date();
  const hour = now.getUTCHours();
  const nextSlot = (Math.floor(hour / 6) + 1) * 6;
  const next = new Date(now);
  if (nextSlot >= 24) {
    next.setUTCDate(next.getUTCDate() + 1);
    next.setUTCHours(0, 0, 0, 0);
  } else {
    next.setUTCHours(nextSlot, 0, 0, 0);
  }
  return next;
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return 'Imminent';
  const h = Math.floor(ms / (1000 * 60 * 60));
  const m = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  const s = Math.floor((ms % (1000 * 60)) / 1000);
  return `${h}h ${m}m ${s}s`;
}

export default function AutonomyBadge({
  generatedAt,
  agentReason,
  weatherContext,
  mood,
  cycle,
}: AutonomyBadgeProps) {
  const theme = getMoodTheme(mood);
  const [countdown, setCountdown] = useState('');
  const [nextRunStr, setNextRunStr] = useState('');

  useEffect(() => {
    const update = () => {
      const next = getNextRunDate();
      const diff = next.getTime() - Date.now();
      setCountdown(formatCountdown(diff));
      setNextRunStr(
        next.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }) +
          ' · ' +
          next.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const formatTime = (iso?: string) => {
    if (!iso) return 'Awaiting first run';
    try {
      const d = new Date(iso);
      return (
        d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
        ' · ' +
        d.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })
      );
    } catch {
      return 'Awaiting first run';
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

      {/* Autonomous Context Badges — 2×2 grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono">
        {/* Last Autonomous Run */}
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
          <Clock className="w-3.5 h-3.5 text-white/40 flex-shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-white/30 block">
              Last Autonomous Run
            </span>
            <span className="text-white/70 text-[11px] truncate block">
              {formatTime(generatedAt)}
            </span>
          </div>
        </div>

        {/* Next Autonomous Run */}
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
          <Timer className="w-3.5 h-3.5 text-cyan-400/60 flex-shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-white/30 block">
              Next Autonomous Run
            </span>
            <span className="text-cyan-300/80 text-[11px] truncate block">
              {nextRunStr} ({countdown})
            </span>
          </div>
        </div>

        {/* Current Agent Cycle */}
        {cycle != null && (
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
            <Zap className="w-3.5 h-3.5 text-amber-300/60 flex-shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-white/30 block">
                Agent Cycle
              </span>
              <span className="text-white/70 text-[11px] truncate block">
                Cycle {cycle} of 4 · Every 6 Hours
              </span>
            </div>
          </div>
        )}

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
