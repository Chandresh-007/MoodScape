import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, RefreshCw, Moon, Calendar, AlertCircle, Cloud } from 'lucide-react';
import AmbientBackground from './components/AmbientBackground';
import TodaysWorld from './components/TodaysWorld';
import AutonomyBadge from './components/AutonomyBadge';
import Archive from './components/Archive';
import LoadingSkeleton from './components/LoadingSkeleton';
import ThemeSelector from './components/ThemeSelector';
import AgentMemoryGraph from './components/AgentMemoryGraph';
import AwsArchitectureModal from './components/AwsArchitectureModal';
import { fetchMoodscapeData } from './utils/api';
import type { MoodscapeData } from './types/world';
import { getMoodTheme } from './types/world';

export default function App() {
  const [data, setData] = useState<MoodscapeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [customMood, setCustomMood] = useState<string | null>(null);
  const [awsModalOpen, setAwsModalOpen] = useState(false);

  const loadData = () => {
    setLoading(true);
    setError(null);
    fetchMoodscapeData()
      .then((res) => {
        setData(res);
      })
      .catch(() => {
        setError("Unable to connect to Moodscape S3 storage. Please check connection.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const originalMood = data?.today?.mood || 'Whimsical';
  const activeMood = customMood || originalMood;
  const theme = getMoodTheme(activeMood);

  return (
    <div className="relative min-h-screen overflow-x-hidden selection:bg-purple-500/30 selection:text-white">
      {/* Dynamic atmospheric mood lighting */}
      <AmbientBackground mood={activeMood} />

      {/* Main App Container */}
      <div className="relative z-10 min-h-screen flex flex-col justify-between max-w-5xl mx-auto px-5 sm:px-8 md:px-12 lg:px-16 py-8 sm:py-12">
        {/* Editorial Top Navigation & Header */}
        <motion.header
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-white/[0.06]"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className={`w-4 h-4 ${theme.accentText}`} />
              <h1 className="text-xs uppercase tracking-[0.35em] text-white/80 font-mono font-semibold">
                Moodscape
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-white/40 font-light italic">
              Your world is already waiting.
            </p>
          </div>

          {/* Action pills & AWS Architecture Inspector Button */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setAwsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono text-amber-300/90 bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/25 hover:border-amber-500/40 transition-all cursor-pointer shadow-sm active:scale-95"
              title="Inspect AWS Cloud Architecture & Telemetry"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>AWS Cloud Inspector</span>
            </button>

            {/* Autonomous schedule indicator */}
            <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-mono text-white/50 bg-white/[0.02] border border-white/[0.05]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Every 6 Hours</span>
            </div>

            <button
              onClick={loadData}
              disabled={loading}
              className="p-2 rounded-full text-white/40 hover:text-white/80 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08] transition-all cursor-pointer disabled:opacity-50"
              title="Refresh today's world from S3"
              aria-label="Refresh today's world from S3"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </motion.header>

        {/* Core Content Area */}
        <main className="flex-1 py-10 sm:py-16">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <LoadingSkeleton />
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-20 px-6 max-w-md mx-auto space-y-4"
              >
                <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto text-rose-400">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-2xl text-white">Connection Error</h3>
                <p className="text-sm text-white/50 leading-relaxed font-light">{error}</p>
                <button
                  onClick={loadData}
                  className="px-5 py-2.5 rounded-xl text-xs font-mono text-white bg-white/[0.08] hover:bg-white/[0.12] border border-white/[0.1] transition-all cursor-pointer"
                >
                  Retry Connection
                </button>
              </motion.div>
            ) : data?.today ? (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="space-y-16 sm:space-y-20"
              >
                {/* Today's World Section */}
                <div className="space-y-10">
                  <div className="flex items-center gap-2 text-white/30 text-[10px] uppercase font-mono tracking-[0.3em]">
                    <Moon className="w-3 h-3 text-white/30" />
                    <span>Today's World</span>
                  </div>

                  <TodaysWorld world={{ ...data.today, mood: activeMood }} />

                  {/* Evidence of Autonomous Scheduled Generation */}
                  <AutonomyBadge
                    generatedAt={data.today.generatedAt}
                    agentReason={data.today.agentReason}
                    weatherContext={data.today.weatherContext}
                    mood={activeMood}
                    cycle={data.today.cycle}
                    scheduleInterval={data.today.scheduleInterval}
                  />
                </div>

                {/* Interactive Mood Theme Switcher & Atmosphere Engine */}
                <div className="pt-4 border-t border-white/[0.06]">
                  <ThemeSelector
                    activeMood={activeMood}
                    originalMood={originalMood}
                    onSelectMood={(m) => setCustomMood(m)}
                  />
                </div>

                {/* Agent Style Memory & Divergence Visualization */}
                <div className="pt-2">
                  <AgentMemoryGraph today={data.today} archive={data.archive} />
                </div>

                {/* Previous Worlds Archive */}
                {data.archive.length > 0 && (
                  <div className="pt-6 border-t border-white/[0.06]">
                    <Archive worlds={data.archive} />
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-24 space-y-4 max-w-sm mx-auto"
              >
                <div className="w-14 h-14 rounded-full bg-white/[0.03] border border-white/[0.08] flex items-center justify-center mx-auto text-2xl">
                  🌙
                </div>
                <h3 className="font-serif text-2xl text-white/90">Awaiting The Dawn</h3>
                <p className="text-white/40 text-xs sm:text-sm leading-relaxed font-light">
                  Today's world is being shaped. The autonomous agent runs every 6 hours.
                </p>
                <div className="flex items-center justify-center gap-2 text-[11px] font-mono text-white/30 pt-2">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Scheduled EventBridge Trigger</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Editorial Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-white/35"
        >
          <div className="flex items-center gap-2 text-center sm:text-left">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Moodscape · Autonomous Creative Agent</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] text-white/30">
            <button
              onClick={() => setAwsModalOpen(true)}
              className="text-amber-300/80 hover:text-amber-200 underline cursor-pointer"
            >
              AWS Telemetry & Specs
            </button>
            <span>·</span>
            <span>Amazon Bedrock (Nova Lite)</span>
            <span>·</span>
            <span>Amazon S3</span>
          </div>
        </motion.footer>
      </div>

      {/* AWS Cloud Architecture & Telemetry Inspector Modal */}
      <AwsArchitectureModal
        isOpen={awsModalOpen}
        onClose={() => setAwsModalOpen(false)}
        world={data?.today || null}
      />
    </div>
  );
}
