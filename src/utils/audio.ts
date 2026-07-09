/**
 * Web Audio API synthesizer engine for high-quality sound effects.
 * No external file dependencies - entirely self-contained and performant.
 */

import { SoundEffect } from '../types';

// Global cache for noise buffer to prevent recreating it unnecessarily
let cachedNoiseBuffer: AudioBuffer | null = null;

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const bufferSize = ctx.sampleRate * 1.5; // 1.5 seconds of noise
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

// Interface to manage a playing instance of a sound
export interface ActiveSoundInstance {
  id: string;
  soundId: string;
  stop: () => void;
}

/**
 * Creates and schedules an ADSR envelope on a gain node.
 */
function applyEnvelope(
  gainNode: GainNode,
  ctx: AudioContext,
  startTime: number,
  duration: number,
  options: { attack?: number; decay?: number; sustain?: number; release?: number } = {}
) {
  const { attack = 0.01, decay = 0.05, sustain = 0.5, release = 0.1 } = options;
  const gain = gainNode.gain;

  gain.setValueAtTime(0, startTime);
  // Attack
  gain.linearRampToValueAtTime(1, startTime + attack);
  // Decay & Sustain
  gain.exponentialRampToValueAtTime(sustain, startTime + attack + decay);
  // Sustain hold duration
  const holdEndTime = startTime + Math.max(attack + decay, duration - release);
  gain.setValueAtTime(sustain, holdEndTime);
  // Release
  gain.exponentialRampToValueAtTime(0.0001, holdEndTime + release);
}

export const soundEffectsDefinitions: SoundEffect[] = [
  {
    id: 'coin',
    name: 'Retro Coin',
    category: 'retro' as const,
    description: 'Classic arcade collect sound',
    shortcut: 'Q',
    color: 'from-amber-400 to-yellow-500 shadow-yellow-100 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.connect(gain);
      gain.connect(dest);

      const f1 = 987.77 * pitchMult; // B5
      const f2 = 1318.51 * pitchMult; // E6

      osc.frequency.setValueAtTime(f1, startTime);
      osc.frequency.setValueAtTime(f2, startTime + 0.08 * durationMult);

      gain.gain.setValueAtTime(0.15, startTime);
      gain.gain.setValueAtTime(0.15, startTime + 0.08 * durationMult);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.3 * durationMult);

      osc.start(startTime);
      osc.stop(startTime + 0.35 * durationMult);

      return {
        stop: () => {
          try { osc.stop(); } catch (e) {}
        }
      };
    }
  },
  {
    id: 'laser',
    name: 'Space Laser',
    category: 'synth' as const,
    description: 'Downward pitch laser pulse',
    shortcut: 'W',
    color: 'from-cyan-400 to-blue-500 shadow-blue-100 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.connect(gain);
      gain.connect(dest);

      osc.frequency.setValueAtTime(1200 * pitchMult, startTime);
      osc.frequency.exponentialRampToValueAtTime(80 * pitchMult, startTime + 0.25 * durationMult);

      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.25 * durationMult);

      osc.start(startTime);
      osc.stop(startTime + 0.26 * durationMult);

      return {
        stop: () => {
          try { osc.stop(); } catch (e) {}
        }
      };
    }
  },
  {
    id: 'explosion',
    name: 'Kaboom',
    category: 'percussion' as const,
    description: 'Thundering lowpass noise burst',
    shortcut: 'E',
    color: 'from-red-400 to-orange-500 shadow-orange-100 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';

      const gain = ctx.createGain();

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      filter.frequency.setValueAtTime(1000 * pitchMult, startTime);
      filter.frequency.exponentialRampToValueAtTime(30 * pitchMult, startTime + 0.5 * durationMult);

      gain.gain.setValueAtTime(0.3, startTime);
      gain.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.6 * durationMult);

      noise.start(startTime);
      noise.stop(startTime + 0.65 * durationMult);

      return {
        stop: () => {
          try { noise.stop(); } catch (e) {}
        }
      };
    }
  },
  {
    id: 'jump',
    name: 'Retro Jump',
    category: 'retro' as const,
    description: 'Classic rising synthesizer sweep',
    shortcut: 'R',
    color: 'from-emerald-400 to-teal-500 shadow-teal-100 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.connect(gain);
      gain.connect(dest);

      osc.frequency.setValueAtTime(150 * pitchMult, startTime);
      osc.frequency.exponentialRampToValueAtTime(650 * pitchMult, startTime + 0.18 * durationMult);

      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.18 * durationMult);

      osc.start(startTime);
      osc.stop(startTime + 0.19 * durationMult);

      return {
        stop: () => {
          try { osc.stop(); } catch (e) {}
        }
      };
    }
  },
  {
    id: 'levelup',
    name: 'Level Up',
    category: 'chords' as const,
    description: 'Bright ascending major arpeggio',
    shortcut: 'T',
    color: 'from-violet-400 to-purple-500 shadow-purple-100 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      const oscillators: OscillatorNode[] = [];
      const duration = 0.5 * durationMult;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq * pitchMult, startTime + idx * 0.08 * durationMult);

        osc.connect(gain);
        gain.connect(dest);

        const noteStart = startTime + idx * 0.08 * durationMult;
        gain.gain.setValueAtTime(0, noteStart);
        gain.gain.linearRampToValueAtTime(0.12, noteStart + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.25 * durationMult);

        osc.start(noteStart);
        osc.stop(noteStart + 0.28 * durationMult);
        oscillators.push(osc);
      });

      return {
        stop: () => {
          oscillators.forEach(osc => {
            try { osc.stop(); } catch (e) {}
          });
        }
      };
    }
  },
  {
    id: 'powerdown',
    name: 'Power Down',
    category: 'retro' as const,
    description: 'Descending sad retro oscillator',
    shortcut: 'Y',
    color: 'from-pink-400 to-rose-500 shadow-rose-100 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.connect(gain);
      gain.connect(dest);

      osc.frequency.setValueAtTime(440 * pitchMult, startTime);
      osc.frequency.linearRampToValueAtTime(110 * pitchMult, startTime + 0.45 * durationMult);

      gain.gain.setValueAtTime(0.15, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.45 * durationMult);

      osc.start(startTime);
      osc.stop(startTime + 0.46 * durationMult);

      return {
        stop: () => {
          try { osc.stop(); } catch (e) {}
        }
      };
    }
  },
  {
    id: 'zap',
    name: 'Laser Zap',
    category: 'synth' as const,
    description: 'High-speed modulated zap effect',
    shortcut: 'U',
    color: 'from-lime-400 to-emerald-500 shadow-emerald-100 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.connect(gain);
      gain.connect(dest);

      const duration = 0.2 * durationMult;
      // Modulate frequency rapidly using a linear ramp
      osc.frequency.setValueAtTime(2000 * pitchMult, startTime);
      osc.frequency.linearRampToValueAtTime(100 * pitchMult, startTime + duration * 0.4);
      osc.frequency.linearRampToValueAtTime(1200 * pitchMult, startTime + duration * 0.7);
      osc.frequency.exponentialRampToValueAtTime(50 * pitchMult, startTime + duration);

      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.01);

      return {
        stop: () => {
          try { osc.stop(); } catch (e) {}
        }
      };
    }
  },
  {
    id: 'tada',
    name: 'Tada Chime',
    category: 'chords' as const,
    description: 'Cheerful double major chord fanfar',
    shortcut: 'I',
    color: 'from-yellow-400 to-amber-500 shadow-amber-100 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const oscillators: OscillatorNode[] = [];

      // Play C Major (G4, C5, E5) then F Major (A4, C5, F5) or just full stacked triumph chords
      const notesFirst = [392.00, 523.25, 659.25]; // G4, C5, E5
      const notesSecond = [440.00, 523.25, 698.46]; // A4, C5, F5

      // First chord
      notesFirst.forEach(freq => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * pitchMult, startTime);
        osc.connect(gain);
        gain.connect(dest);

        gain.gain.setValueAtTime(0.08, startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.2 * durationMult);

        osc.start(startTime);
        osc.stop(startTime + 0.22 * durationMult);
        oscillators.push(osc);
      });

      // Second chord hit slightly delayed
      const delay = 0.18 * durationMult;
      notesSecond.forEach(freq => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * pitchMult, startTime + delay);
        osc.connect(gain);
        gain.connect(dest);

        gain.gain.setValueAtTime(0, startTime + delay);
        gain.gain.linearRampToValueAtTime(0.1, startTime + delay + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + delay + 0.4 * durationMult);

        osc.start(startTime + delay);
        osc.stop(startTime + delay + 0.42 * durationMult);
        oscillators.push(osc);
      });

      return {
        stop: () => {
          oscillators.forEach(osc => {
            try { osc.stop(); } catch (e) {}
          });
        }
      };
    }
  },
  {
    id: 'defeat',
    name: 'Game Over',
    category: 'chords' as const,
    description: 'Mournful descending minor melody',
    shortcut: 'O',
    color: 'from-slate-600 to-gray-800 shadow-gray-200 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      // Descending minor theme C4 -> Ab3 -> G3 -> F3 with a detuned oscillator vibe
      const melody = [261.63, 207.65, 196.00, 174.61]; 
      const duration = 0.7 * durationMult;
      const step = 0.12 * durationMult;
      const oscillators: OscillatorNode[] = [];

      melody.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        // Slightly detuned sawtooth for that vintage retro low-fi sad feel
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq * pitchMult, startTime + idx * step);

        // Add a second detuned oscillator for chorus/thickness
        const detunedOsc = ctx.createOscillator();
        detunedOsc.type = 'sawtooth';
        detunedOsc.frequency.setValueAtTime((freq - 2) * pitchMult, startTime + idx * step);

        osc.connect(gain);
        detunedOsc.connect(gain);
        gain.connect(dest);

        const noteStart = startTime + idx * step;
        gain.gain.setValueAtTime(0, noteStart);
        gain.gain.linearRampToValueAtTime(0.12, noteStart + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + step * 2.2);

        osc.start(noteStart);
        detunedOsc.start(noteStart);
        osc.stop(noteStart + step * 2.3);
        detunedOsc.stop(noteStart + step * 2.3);

        oscillators.push(osc, detunedOsc);
      });

      return {
        stop: () => {
          oscillators.forEach(osc => {
            try { osc.stop(); } catch (e) {}
          });
        }
      };
    }
  },
  {
    id: 'siren',
    name: 'Alarm Siren',
    category: 'synth' as const,
    description: 'Alternating high-frequency siren',
    shortcut: 'P',
    color: 'from-red-500 to-rose-600 shadow-rose-200 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.connect(gain);
      gain.connect(dest);

      const duration = 0.8 * durationMult;
      // Alternate frequency every 150ms
      const f1 = 700 * pitchMult;
      const f2 = 900 * pitchMult;

      osc.frequency.setValueAtTime(f1, startTime);
      osc.frequency.setValueAtTime(f2, startTime + 0.15 * durationMult);
      osc.frequency.setValueAtTime(f1, startTime + 0.3 * durationMult);
      osc.frequency.setValueAtTime(f2, startTime + 0.45 * durationMult);
      osc.frequency.setValueAtTime(f1, startTime + 0.6 * durationMult);

      gain.gain.setValueAtTime(0.1, startTime);
      gain.gain.setValueAtTime(0.1, startTime + duration - 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);

      return {
        stop: () => {
          try { osc.stop(); } catch (e) {}
        }
      };
    }
  },
  {
    id: 'blip',
    name: 'Tiny Blip',
    category: 'retro' as const,
    description: 'Ultra short digital synthesizer pulse',
    shortcut: 'A',
    color: 'from-teal-300 to-cyan-400 shadow-cyan-100 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(dest);

      osc.frequency.setValueAtTime(950 * pitchMult, startTime);
      osc.frequency.exponentialRampToValueAtTime(1400 * pitchMult, startTime + 0.05 * durationMult);

      gain.gain.setValueAtTime(0.18, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.055 * durationMult);

      osc.start(startTime);
      osc.stop(startTime + 0.06 * durationMult);

      return {
        stop: () => {
          try { osc.stop(); } catch (e) {}
        }
      };
    }
  },
  {
    id: 'chime',
    name: 'Golden Chime',
    category: 'chords' as const,
    description: 'Rich bright metallic ring',
    shortcut: 'S',
    color: 'from-amber-300 to-orange-400 shadow-orange-100 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      // A bell sound is made of non-harmonic multiples: Fundamental, 1.5x, 2.0x, 2.5x, etc.
      const baseFreq = 587.33 * pitchMult; // D5
      const ratios = [1, 1.5, 2, 2.6, 3.1];
      const oscillators: OscillatorNode[] = [];
      const duration = 0.9 * durationMult;

      ratios.forEach((ratio, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * ratio, startTime);

        osc.connect(gain);
        gain.connect(dest);

        // High frequency modes decay faster
        const decayScale = 1 / (index + 1);
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.08 * decayScale, startTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * decayScale);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.05);
        oscillators.push(osc);
      });

      return {
        stop: () => {
          oscillators.forEach(osc => {
            try { osc.stop(); } catch (e) {}
          });
        }
      };
    }
  },
  {
    id: 'kick',
    name: 'Kick Drum',
    category: 'percussion' as const,
    description: 'Deep analog baseline kick hit',
    shortcut: 'D',
    color: 'from-indigo-500 to-indigo-700 shadow-indigo-200 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(dest);

      // Fast frequency fall representing a punchy kick drum
      osc.frequency.setValueAtTime(150 * pitchMult, startTime);
      osc.frequency.exponentialRampToValueAtTime(0.01 * pitchMult, startTime + 0.12 * durationMult);

      gain.gain.setValueAtTime(0.4, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.13 * durationMult);

      osc.start(startTime);
      osc.stop(startTime + 0.14 * durationMult);

      return {
        stop: () => {
          try { osc.stop(); } catch (e) {}
        }
      };
    }
  },
  {
    id: 'snare',
    name: 'Snare Hit',
    category: 'percussion' as const,
    description: 'Crisp white-noise snare snap',
    shortcut: 'F',
    color: 'from-pink-500 to-rose-600 shadow-rose-200 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;

      // 1. White Noise snap
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'highpass';
      noiseFilter.frequency.setValueAtTime(1000, startTime);
      const noiseGain = ctx.createGain();

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(dest);

      noiseGain.gain.setValueAtTime(0.25, startTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.15 * durationMult);

      // 2. Fundamental pitch body (around 180Hz)
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180 * pitchMult, startTime);

      osc.connect(oscGain);
      oscGain.connect(dest);

      oscGain.gain.setValueAtTime(0.15, startTime);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.08 * durationMult);

      noise.start(startTime);
      osc.start(startTime);

      noise.stop(startTime + 0.16 * durationMult);
      osc.stop(startTime + 0.10 * durationMult);

      return {
        stop: () => {
          try { noise.stop(); } catch (e) {}
          try { osc.stop(); } catch (e) {}
        }
      };
    }
  },
  {
    id: 'teleport',
    name: 'Teleport',
    category: 'synth' as const,
    description: 'Fast sci-fi resonant pitch ring',
    shortcut: 'G',
    color: 'from-fuchsia-400 to-pink-500 shadow-pink-100 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc2.type = 'triangle';

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(dest);

      const duration = 0.5 * durationMult;

      osc.frequency.setValueAtTime(300 * pitchMult, startTime);
      osc.frequency.exponentialRampToValueAtTime(1200 * pitchMult, startTime + duration);

      osc2.frequency.setValueAtTime(305 * pitchMult, startTime);
      osc2.frequency.exponentialRampToValueAtTime(1210 * pitchMult, startTime + duration);

      gain.gain.setValueAtTime(0.12, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.start(startTime);
      osc2.start(startTime);

      osc.stop(startTime + duration + 0.05);
      osc2.stop(startTime + duration + 0.05);

      return {
        stop: () => {
          try { osc.stop(); } catch (e) {}
          try { osc2.stop(); } catch (e) {}
        }
      };
    }
  },
  {
    id: 'space_ambience',
    name: 'Hyperspace',
    category: 'synth' as const,
    description: 'Ethereal ambient space soundscape',
    shortcut: 'H',
    color: 'from-blue-400 to-indigo-500 shadow-indigo-100 dark:shadow-none',
    play: (ctx: AudioContext, dest: AudioNode, durationMult = 1, pitchMult = 1) => {
      const startTime = ctx.currentTime;
      const osc = ctx.createOscillator();
      const oscFilter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      oscFilter.type = 'bandpass';
      oscFilter.Q.setValueAtTime(8, startTime);

      osc.connect(oscFilter);
      oscFilter.connect(gain);
      gain.connect(dest);

      const duration = 1.2 * durationMult;

      // Slow moving filter cutoff creating sweeping wind/resonance
      osc.frequency.setValueAtTime(110 * pitchMult, startTime);
      oscFilter.frequency.setValueAtTime(300 * pitchMult, startTime);
      oscFilter.frequency.exponentialRampToValueAtTime(1500 * pitchMult, startTime + duration * 0.5);
      oscFilter.frequency.exponentialRampToValueAtTime(400 * pitchMult, startTime + duration);

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.18, startTime + 0.2 * durationMult);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);

      return {
        stop: () => {
          try { osc.stop(); } catch (e) {}
        }
      };
    }
  }
];
