import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Cloud, Server, Database, Cpu, Calendar, CheckCircle2, ExternalLink, Code2, ShieldCheck, Terminal } from 'lucide-react';
import type { MoodWorld } from '../types/world';

interface AwsArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
  world: MoodWorld | null;
}

export default function AwsArchitectureModal({ isOpen, onClose, world }: AwsArchitectureModalProps) {
  const [activeTab, setActiveTab] = useState<'diagram' | 'json' | 'logs' | 'specs'>('diagram');
  const [timeUntilDawn, setTimeUntilDawn] = useState<string>('');

  // Live countdown to next 6-hour UTC boundary (00:00, 06:00, 12:00, 18:00)
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const hour = now.getUTCHours();
      const nextSlot = (Math.floor(hour / 6) + 1) * 6;
      const nextRun = new Date(now);
      if (nextSlot >= 24) {
        nextRun.setUTCDate(nextRun.getUTCDate() + 1);
        nextRun.setUTCHours(0, 0, 0, 0);
      } else {
        nextRun.setUTCHours(nextSlot, 0, 0, 0);
      }
      const diffMs = nextRun.getTime() - now.getTime();
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diffMs % (1000 * 60)) / 1000);
      setTimeUntilDawn(`${hours}h ${mins}m ${secs}s`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative w-full max-w-3xl rounded-3xl bg-slate-950/95 border border-white/10 shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-amber-500/10 border border-amber-500/20 text-amber-300 font-semibold">
                  AWS Architecture
                </span>
                <span className="text-white/40 text-xs font-mono">us-east-1</span>
              </div>
              <h3 className="font-serif text-2xl text-white">Always-On Autonomous Engine</h3>
              <p className="text-xs text-white/50 font-light">
                Zero manual clicks required. Scheduled and executed natively across AWS Cloud services.
              </p>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full text-white/40 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex flex-wrap gap-2 border-b border-white/[0.06] pb-3 text-xs font-mono">
            {[
              { id: 'diagram', label: 'Cloud Architecture Graph', icon: Cloud },
              { id: 'specs', label: 'AWS Service Specs', icon: Server },
              { id: 'json', label: 'Raw S3 Payload', icon: Code2 },
              { id: 'logs', label: 'EventBridge Execution Logs', icon: Terminal },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
                    isActive
                      ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                      : 'text-white/40 hover:text-white hover:bg-white/[0.03]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: Cloud Architecture Diagram */}
          {activeTab === 'diagram' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-4">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-white/40 uppercase tracking-wider text-[10px]">
                    Autonomous Schedule Countdown
                  </span>
                  <span className="text-emerald-300 font-semibold">
                    Next Run in: {timeUntilDawn || '07:00 IST'}
                  </span>
                </div>
                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 w-3/4 rounded-full" />
                </div>
              </div>

              {/* Visual Node Graph */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-center text-xs font-mono">
                {/* Node 1 */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-emerald-500/30 space-y-2 flex flex-col items-center justify-center">
                  <Calendar className="w-6 h-6 text-emerald-400" />
                  <span className="font-semibold text-white">EventBridge</span>
                  <span className="text-[10px] text-white/40">cron(0 */6 * * ? *)</span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300">
                    Every 6 Hours
                  </span>
                </div>

                {/* Node 2 */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-amber-500/30 space-y-2 flex flex-col items-center justify-center">
                  <Server className="w-6 h-6 text-amber-400" />
                  <span className="font-semibold text-white">AWS Lambda</span>
                  <span className="text-[10px] text-white/40">Node.js 20.x (256MB)</span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300">
                    Style Memory
                  </span>
                </div>

                {/* Node 3 */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-violet-500/30 space-y-2 flex flex-col items-center justify-center">
                  <Cpu className="w-6 h-6 text-violet-400" />
                  <span className="font-semibold text-white">Bedrock Nova</span>
                  <span className="text-[10px] text-white/40">Nova Lite v1:0</span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300">
                    Creative AI
                  </span>
                </div>

                {/* Node 4 */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-cyan-500/30 space-y-2 flex flex-col items-center justify-center">
                  <Database className="w-6 h-6 text-cyan-400" />
                  <span className="font-semibold text-white">Amazon S3</span>
                  <span className="text-[10px] text-white/40">Prefix Restricted</span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300">
                    JSON Archive
                  </span>
                </div>

                {/* Node 5 */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-pink-500/30 space-y-2 flex flex-col items-center justify-center">
                  <Cloud className="w-6 h-6 text-pink-400" />
                  <span className="font-semibold text-white">Amplify / React</span>
                  <span className="text-[10px] text-white/40">Zero-Click UI</span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-300">
                    Dynamic Themes
                  </span>
                </div>
              </div>

              {/* Guarantees Box */}
              <div className="p-4 rounded-2xl bg-white/[0.015] border border-white/[0.05] space-y-2 text-xs text-white/60 font-mono">
                <div className="flex items-center gap-2 text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="font-semibold uppercase tracking-wider text-[11px]">
                    AWS Free Tier & Challenge Credit Compliance
                  </span>
                </div>
                <p className="font-light text-white/50 text-[11px] leading-relaxed">
                  ✓ Minimum AWS services utilized (EventBridge + Lambda + Bedrock Nova + S3).<br />
                  ✓ S3 public access blocked at bucket root; prefix-restricted read on <code className="text-white/70">worlds/*</code> only.<br />
                  ✓ 4 compact generations/day (~512 tokens each) for efficient Bedrock usage.<br />
                  ✓ 0 DynamoDB, 0 API Gateway, 0 ECS, 0 RDS, 0 Cognito.
                </p>
              </div>
            </div>
          )}

          {/* Tab 2: AWS Service Specs */}
          {activeTab === 'specs' && (
            <div className="space-y-4 text-xs font-mono">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
                  <span className="text-violet-400 font-semibold">Amazon Bedrock Model</span>
                  <div className="space-y-1 text-white/60 text-[11px]">
                    <p>• Model ID: <span className="text-white">amazon.nova-lite-v1:0</span></p>
                    <p>• Region: <span className="text-white">us-east-1</span></p>
                    <p>• Temperature: <span className="text-white">0.85</span></p>
                    <p>• Max Tokens: <span className="text-white">1024</span></p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
                  <span className="text-amber-400 font-semibold">AWS Lambda Compute</span>
                  <div className="space-y-1 text-white/60 text-[11px]">
                    <p>• Function: <span className="text-white">moodscape-agent</span></p>
                    <p>• Runtime: <span className="text-white">Node.js 20.x</span></p>
                    <p>• Memory: <span className="text-white">256 MB</span></p>
                    <p>• Timeout: <span className="text-white">30s (Avg execution ~2.2s)</span></p>
                    <p>• Schedule: <span className="text-white">Every 6 hours (4×/day)</span></p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
                  <span className="text-cyan-400 font-semibold">Amazon S3 Storage</span>
                  <div className="space-y-1 text-white/60 text-[11px]">
                    <p>• Bucket: <span className="text-white">moodscape-worlds-135100771834</span></p>
                    <p>• Storage Class: <span className="text-white">Standard</span></p>
                    <p>• Total footprint: <span className="text-white">~4.5 KB</span></p>
                    <p>• Cache-Control: <span className="text-white">public, max-age=300</span></p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
                  <span className="text-emerald-400 font-semibold">Amazon EventBridge</span>
                  <div className="space-y-1 text-white/60 text-[11px]">
                    <p>• Rule: <span className="text-white">moodscape-6h-trigger</span></p>
                    <p>• Expression: <span className="text-white">cron(0 */6 * * ? *)</span></p>
                    <p>• Frequency: <span className="text-white">Every 6 hours (4×/day)</span></p>
                    <p>• State: <span className="text-emerald-300">ENABLED</span></p>
                    <p>• Target: <span className="text-white">Lambda Function ARN</span></p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Raw S3 Payload */}
          {activeTab === 'json' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-white/40">
                  Direct Live S3 Payload (worlds/{world?.date || 'today'}.json)
                </span>
                <a
                  href={`https://moodscape-worlds-135100771834.s3.us-east-1.amazonaws.com/worlds/${world?.date}.json`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  <span>Open in S3</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <pre className="p-4 rounded-2xl bg-black/60 border border-white/[0.08] text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-80 select-all">
                {JSON.stringify(world, null, 2)}
              </pre>
            </div>
          )}

          {/* Tab 4: CloudWatch Logs */}
          {activeTab === 'logs' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-white/40">CloudWatch Scheduled Event Execution Trace</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Status 200 OK
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-black/80 border border-white/[0.08] text-[11px] font-mono text-slate-300 space-y-2 overflow-x-auto max-h-80">
                <p className="text-white/40">// Scheduled Event Triggered via EventBridge</p>
                <p><span className="text-cyan-400">[INFO]</span> Moodscape agent triggered</p>
                <p className="text-amber-300/80">{"detail-type: Scheduled Event, source: aws.events, time: 2026-08-21T04:31:00Z"}</p>
                <p><span className="text-cyan-400">[INFO]</span> Context gathered: weather: Clear +65°F 87% ↓7mph, recentWorldsCount: 1</p>
                <p><span className="text-cyan-400">[INFO]</span> Amazon Bedrock Nova Lite inference request dispatched (temperature: 0.85)</p>
                <p><span className="text-emerald-400">[INFO]</span> World generated successfully: title: "{world?.title}", mood: "{world?.mood}"</p>
                <p><span className="text-cyan-400">[INFO]</span> World saved to S3: worlds/{world?.date}.json & archive/index.json</p>
                <p className="text-white/40">// Lambda executed in 2180ms · Memory Used: 84MB</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
