import { useMemo } from 'react';
import { getMoodTheme } from '../types/world';

interface AmbientBackgroundProps {
  mood?: string;
}

export default function AmbientBackground({ mood }: AmbientBackgroundProps) {
  const theme = getMoodTheme(mood);

  // Generate stable deterministic motes
  const motes = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: `${(i * 5.8 + 2.3) % 100}%`,
      delay: `${(i * 1.3) % 14}s`,
      duration: `${18 + (i % 7) * 3}s`,
      size: `${2 + (i % 3)}px`,
      driftX: `${((i % 5) - 2) * 24}px`,
      opacity: 0.12 + (i % 4) * 0.05,
    }));
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
      {/* Dynamic mood backdrop */}
      <div
        className={`absolute inset-0 bg-gradient-to-b ${theme.bgGradient} transition-colors duration-[2500ms] ease-in-out`}
      />

      {/* Top right ambient glow orb */}
      <div
        className="ambient-orb w-[420px] sm:w-[600px] h-[420px] sm:h-[600px]"
        style={{
          background: `radial-gradient(circle, ${theme.glowOrb1}, transparent 70%)`,
          top: '-10%',
          right: '-8%',
          animationDelay: '0s',
          transition: 'background 2500ms ease',
        }}
      />

      {/* Bottom left ambient glow orb */}
      <div
        className="ambient-orb w-[360px] sm:w-[500px] h-[360px] sm:h-[500px]"
        style={{
          background: `radial-gradient(circle, ${theme.glowOrb2}, transparent 70%)`,
          bottom: '-12%',
          left: '-8%',
          animationDelay: '6s',
          transition: 'background 2500ms ease',
        }}
      />

      {/* Center atmospheric aura */}
      <div
        className="ambient-orb w-[280px] sm:w-[400px] h-[280px] sm:h-[400px] top-1/3 left-1/2 -translate-x-1/2"
        style={{
          background: `radial-gradient(circle, ${theme.glowColor}, transparent 75%)`,
          animationDelay: '3s',
          transition: 'background 2500ms ease',
        }}
      />

      {/* Floating stardust motes */}
      {motes.map((m) => (
        <div
          key={m.id}
          className="particle-mote bg-white"
          style={
            {
              left: m.left,
              width: m.size,
              height: m.size,
              animationDelay: m.delay,
              animationDuration: m.duration,
              opacity: m.opacity,
              '--drift-x': m.driftX,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Subtle organic noise texture */}
      <div
        className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}
