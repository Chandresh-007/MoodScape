import { useState, useEffect } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { getMoodTheme } from '../types/world';

interface AudioPlayerProps {
  mood: string;
}

export default function AudioPlayer({ mood }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const theme = getMoodTheme(mood);

  useEffect(() => {
    if (isPlaying) {
      soundEngine.playMoodSoundscape(mood);
    }
  }, [mood]);

  const togglePlay = () => {
    if (isPlaying) {
      soundEngine.stop();
      setIsPlaying(false);
    } else {
      soundEngine.playMoodSoundscape(mood);
      soundEngine.setVolume(volume);
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    soundEngine.setVolume(val);
  };

  return (
    <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-white/[0.025] border border-white/[0.07] backdrop-blur-md">
      <button
        onClick={togglePlay}
        className={`flex items-center gap-2 text-xs font-mono transition-all cursor-pointer ${
          isPlaying ? theme.accentText : 'text-white/60 hover:text-white'
        }`}
        title={isPlaying ? 'Pause Ambient Soundscape' : 'Play Generative Mood Soundscape'}
      >
        {isPlaying ? (
          <>
            <div className="flex items-center gap-0.5 h-3">
              <span className="w-0.5 h-full bg-emerald-400 animate-[pulse_0.8s_ease-in-out_infinite]" />
              <span className="w-0.5 h-2/3 bg-emerald-400 animate-[pulse_1.1s_ease-in-out_infinite]" />
              <span className="w-0.5 h-full bg-emerald-400 animate-[pulse_0.9s_ease-in-out_infinite]" />
            </div>
            <span className="text-[11px] font-medium tracking-wide">Ambient Active</span>
          </>
        ) : (
          <>
            <Volume2 className="w-3.5 h-3.5" />
            <span className="text-[11px] tracking-wide">Synthesize Audio</span>
          </>
        )}
      </button>

      {isPlaying && (
        <div className="flex items-center gap-2 pl-2 border-l border-white/[0.08]">
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={handleVolumeChange}
            className="w-16 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-violet-400"
            title="Ambient Volume"
          />
          <button
            onClick={() => {
              const newVol = volume > 0 ? 0 : 0.5;
              setVolume(newVol);
              soundEngine.setVolume(newVol);
            }}
            className="text-white/40 hover:text-white/80 cursor-pointer"
          >
            {volume === 0 ? <VolumeX className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
          </button>
        </div>
      )}
    </div>
  );
}
