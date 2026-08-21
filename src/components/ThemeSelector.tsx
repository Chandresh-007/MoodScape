import { motion } from 'framer-motion';
import { Palette, RotateCcw } from 'lucide-react';
import { MOOD_THEMES, type MoodThemeConfig } from '../types/world';

interface ThemeSelectorProps {
  activeMood: string;
  originalMood: string;
  onSelectMood: (mood: string) => void;
}

export default function ThemeSelector({
  activeMood,
  originalMood,
  onSelectMood,
}: ThemeSelectorProps) {
  const isCustom = activeMood.toLowerCase() !== originalMood.toLowerCase();

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06] backdrop-blur-md space-y-3.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-violet-300/80" />
          <span className="text-xs uppercase tracking-[0.2em] text-white/60 font-mono font-medium">
            Mood Palette & Atmosphere Engine
          </span>
        </div>

        {isCustom && (
          <button
            onClick={() => onSelectMood(originalMood)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono text-white/50 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all cursor-pointer"
            title="Reset to today's autonomous mood"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset to Today's Mood ({originalMood})</span>
          </button>
        )}
      </div>

      <p className="text-xs text-white/40 font-light">
        Preview how Moodscape's generative design system and ambient lighting react across emotional states:
      </p>

      {/* Mood chips */}
      <div className="flex flex-wrap gap-1.5 pt-1">
        {Object.entries(MOOD_THEMES).map(([key, config]: [string, MoodThemeConfig]) => {
          const isSelected = activeMood.toLowerCase() === key.toLowerCase();
          const isOriginal = originalMood.toLowerCase() === key.toLowerCase();

          return (
            <motion.button
              key={key}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelectMood(key)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? `${config.pillBg} border ${config.pillBorder} ${config.pillText} shadow-md`
                  : 'bg-white/[0.02] border border-white/[0.05] text-white/50 hover:text-white/80 hover:bg-white/[0.05]'
              }`}
            >
              <span>{key}</span>
              {isOriginal && (
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-white/10 text-white/70">
                  Today
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
