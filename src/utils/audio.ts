// Generative Ambient Soundscape Synthesizer using Web Audio API
// 100% synthesized in-browser with zero external audio assets or bandwidth.

class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private masterGain: GainNode | null = null;
  private nodes: (OscillatorNode | AudioNode)[] = [];
  private intervals: number[] = [];

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolume(vol: number) {
    if (this.masterGain && this.ctx) {
      const clamped = Math.max(0, Math.min(1, vol));
      this.masterGain.gain.setTargetAtTime(clamped * 0.4, this.ctx.currentTime, 0.1);
    }
  }

  public playMoodSoundscape(mood: string) {
    this.stop();
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    this.isPlaying = true;

    const lower = mood.toLowerCase();
    
    // Choose chord frequencies based on mood
    let baseFreq = 110; // A2
    let ratios = [1, 1.2, 1.5, 1.8]; // Minor/Mysterious default

    if (lower.includes('whimsical') || lower.includes('dreamy')) {
      baseFreq = 130.81; // C3
      ratios = [1, 1.25, 1.5, 1.875, 2.25]; // Lydian / Ethereal
    } else if (lower.includes('serene') || lower.includes('hopeful')) {
      baseFreq = 146.83; // D3
      ratios = [1, 1.125, 1.333, 1.5, 1.777]; // Pentatonic calm
    } else if (lower.includes('melancholic') || lower.includes('bittersweet')) {
      baseFreq = 98.00; // G2
      ratios = [1, 1.2, 1.4, 1.5, 1.8]; // Aeolian deep minor
    } else if (lower.includes('nostalgic') || lower.includes('contemplative')) {
      baseFreq = 110; // A2
      ratios = [1, 1.25, 1.5, 1.666, 2.0]; // Warm major warmth
    } else if (lower.includes('eerie')) {
      baseFreq = 82.41; // E2
      ratios = [1, 1.148, 1.414, 1.681]; // Tritone drone
    }

    // 1. Create Sub Drone
    const droneOsc = this.ctx.createOscillator();
    const droneGain = this.ctx.createGain();
    droneOsc.type = 'sine';
    droneOsc.frequency.setValueAtTime(baseFreq * 0.5, this.ctx.currentTime);
    droneGain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    droneOsc.connect(droneGain);
    droneGain.connect(this.masterGain);
    droneOsc.start();
    this.nodes.push(droneOsc, droneGain);

    // 2. Multi-harmonic warm pad oscillators
    ratios.forEach((ratio, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(baseFreq * ratio, this.ctx.currentTime);

      // Gentle LFO pitch drift (chorus effect)
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(0.1 + i * 0.05, this.ctx.currentTime);
      lfoGain.gain.setValueAtTime(1.5, this.ctx.currentTime);
      lfo.connect(osc.frequency);
      lfo.start();
      this.nodes.push(lfo, lfoGain);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(350 + i * 120, this.ctx.currentTime);
      filter.Q.setValueAtTime(1, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.08 / (i + 1), this.ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      this.nodes.push(osc, gain, filter);
    });

    // 3. Gentle harmonic wind / shimmer chimes (probabilistic)
    const intervalId = window.setInterval(() => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      const chime = this.ctx.createOscillator();
      const chimeGain = this.ctx.createGain();
      const chimeFilter = this.ctx.createBiquadFilter();

      const randomRatio = ratios[Math.floor(Math.random() * ratios.length)];
      const octave = Math.random() > 0.5 ? 4 : 8;
      chime.type = 'sine';
      chime.frequency.setValueAtTime(baseFreq * randomRatio * octave, this.ctx.currentTime);

      chimeFilter.type = 'bandpass';
      chimeFilter.frequency.setValueAtTime(chime.frequency.value, this.ctx.currentTime);
      chimeFilter.Q.setValueAtTime(4, this.ctx.currentTime);

      const now = this.ctx.currentTime;
      chimeGain.gain.setValueAtTime(0, now);
      chimeGain.gain.linearRampToValueAtTime(0.04, now + 1.2);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.5);

      chime.connect(chimeFilter);
      chimeFilter.connect(chimeGain);
      chimeGain.connect(this.masterGain);

      chime.start(now);
      chime.stop(now + 4.6);
    }, 3800);

    this.intervals.push(intervalId);
  }

  public stop() {
    this.isPlaying = false;
    this.intervals.forEach((id) => clearInterval(id));
    this.intervals = [];

    this.nodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Safe discard
      }
    });
    this.nodes = [];
  }

  public getIsPlaying() {
    return this.isPlaying;
  }
}

export const soundEngine = new AmbientSoundEngine();
