import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Terminal, Cpu, Sparkles, Shield, Music } from 'lucide-react';
import { UserProfile } from '../types';

interface OnboardingScreenProps {
  onComplete: (profile: UserProfile) => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('Audio Dev');
  const [favoriteWave, setFavoriteWave] = useState<'sine' | 'square' | 'triangle' | 'sawtooth'>('sine');
  const [themeColor, setThemeColor] = useState('sky');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onComplete({
      name: name.trim(),
      role,
      favoriteWave,
      themeColor,
      soundsTriggered: 0,
    });
  };

  const colors = [
    { name: 'Cyan Neon', value: 'sky', bg: 'from-sky-500 to-blue-600', ring: 'ring-sky-500' },
    { name: 'Emerald Wave', value: 'emerald', bg: 'from-emerald-400 to-teal-600', ring: 'ring-emerald-500' },
    { name: 'Hot Violet', value: 'violet', bg: 'from-violet-500 to-fuchsia-600', ring: 'ring-violet-500' },
    { name: 'Solar Amber', value: 'amber', bg: 'from-amber-400 to-orange-600', ring: 'ring-amber-500' },
  ];

  return (
    <div id="onboarding-root" className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans text-slate-200 overflow-hidden relative selection:bg-sky-500/30">
      {/* Absolute sci-fi grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30" />

      {/* Cybernetic glowing background bubbles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-75" />

      <motion.div
        id="onboarding-card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-xl bg-slate-900/80 border border-slate-800 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-2xl relative z-10"
      >
        {/* Terminal Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-5 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/20">
              <Cpu className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[10px] font-mono tracking-widest text-emerald-400 font-bold uppercase">SECURE LINK ESTABLISHED</span>
              </div>
              <h2 className="text-lg font-black uppercase tracking-tight text-white leading-none mt-1">CYBERDECK v1.0</h2>
            </div>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
            <Terminal className="w-3.5 h-3.5" />
            <span>PORT_3000</span>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-400" />
            Initialize Soundboard Node
          </h3>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            Welcome to the retro-futuristic synthesized audio terminal. To unlock full real-time high-fidelity sound controls, calibrate your cyber-profile credentials.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Row 1: Name (Full Width now) */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="hacker-name" className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-sky-400" />
              Your Name *
            </label>
            <input
              id="hacker-name"
              type="text"
              required
              placeholder="e.g., ALEX CHEN"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all font-mono uppercase"
            />
          </div>

          {/* Row 2: Team Role & Fav Wave */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="team-role" className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Synthesis Role
              </label>
              <select
                id="team-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all font-mono"
              >
                <option value="Audio Architect">Audio Architect</option>
                <option value="DSP Engineer">DSP Engineer</option>
                <option value="Synth Maestro">Synth Maestro</option>
                <option value="Hacker-Musician">Hacker-Musician</option>
                <option value="Waveform Analyst">Waveform Analyst</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="fav-wave" className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5 text-sky-400" />
                Favorite LFO Wave
              </label>
              <select
                id="fav-wave"
                value={favoriteWave}
                onChange={(e) => setFavoriteWave(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all font-mono"
              >
                <option value="sine">Sine Wave</option>
                <option value="square">Square Wave</option>
                <option value="triangle">Triangle Wave</option>
                <option value="sawtooth">Sawtooth Wave</option>
              </select>
            </div>
          </div>

          {/* Core Deck Color Palette selector */}
          <div className="flex flex-col gap-2 pt-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Interface Color Sync
            </span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {colors.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setThemeColor(c.value)}
                  className={`flex items-center gap-2 p-2 rounded-xl bg-slate-950 border transition-all cursor-pointer text-left ${
                    themeColor === c.value
                      ? 'border-sky-500/50 bg-sky-500/5'
                      : 'border-slate-800 hover:border-slate-700 hover:bg-slate-900/40'
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded-full bg-gradient-to-br ${c.bg} shrink-0`} />
                  <span className="text-xs font-bold text-slate-300 font-mono leading-none truncate">
                    {c.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Access Request Button */}
          <button
            id="onboarding-submit-btn"
            type="submit"
            disabled={!name.trim()}
            className="w-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-black uppercase tracking-wider text-xs py-3.5 rounded-xl cursor-pointer shadow-[0_0_20px_rgba(14,165,233,0.35)] transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed mt-4"
          >
            <span>Calibrate & Open Cyberdeck</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
}
