import { useState, useEffect } from 'react';
import { Mic, Square, Volume2 } from 'lucide-react';
import { getMoodTheme } from '../types/world';

interface NarratorButtonProps {
  title: string;
  story: string;
  quote: string;
  mood: string;
}

export default function NarratorButton({ title, story, quote, mood }: NarratorButtonProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const theme = getMoodTheme(mood);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setSupported(true);
    }
  }, []);

  const handleSpeak = () => {
    if (!supported) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel(); // Stop any pending speech

    const textToRead = `${title}. ${story}. Reflection: ${quote}`;
    const utterance = new SpeechSynthesisUtterance(textToRead);

    // Pick a natural, calming voice if available
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(
      (v) =>
        v.lang.startsWith('en') &&
        (v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Google') || v.name.includes('Daniel'))
    ) || voices.find((v) => v.lang.startsWith('en'));

    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.rate = 0.88; // Gentle, measured storytelling tempo
    utterance.pitch = 0.95;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  if (!supported) return null;

  return (
    <button
      onClick={handleSpeak}
      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono transition-all duration-200 cursor-pointer active:scale-95 ${
        isSpeaking
          ? `${theme.pillBg} border ${theme.pillBorder} ${theme.accentText} shadow-sm`
          : 'bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] text-white/60 hover:text-white'
      }`}
      title={isSpeaking ? 'Stop narration' : 'Listen to storytelling narration'}
    >
      {isSpeaking ? (
        <>
          <Square className="w-3 h-3 fill-current" />
          <span>Stop Narrator</span>
          <span className="flex items-center gap-0.5 ml-1 h-2.5">
            <span className="w-0.5 h-full bg-current animate-[pulse_0.6s_ease-in-out_infinite]" />
            <span className="w-0.5 h-2/3 bg-current animate-[pulse_0.9s_ease-in-out_infinite]" />
            <span className="w-0.5 h-full bg-current animate-[pulse_0.75s_ease-in-out_infinite]" />
          </span>
        </>
      ) : (
        <>
          <Mic className="w-3.5 h-3.5 text-violet-400" />
          <span>Listen (Narrator)</span>
        </>
      )}
    </button>
  );
}
