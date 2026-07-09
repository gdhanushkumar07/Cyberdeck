export interface SoundEffect {
  id: string;
  name: string;
  category: 'retro' | 'synth' | 'chords' | 'percussion' | 'custom';
  description: string;
  shortcut: string; // Keyboard key like 'q', 'w', etc.
  color: string; // Tailwind color classes for custom theme highlights
  play: (ctx: AudioContext, destination: AudioNode, durationMultiplier?: number, pitchMultiplier?: number) => { stop: () => void };
}

export interface SavedDemoLink {
  url: string;
  notes: string;
}

export interface UserProfile {
  name: string;
  role: string;
  favoriteWave: 'sine' | 'square' | 'triangle' | 'sawtooth';
  themeColor: string;
  soundsTriggered: number;
}

