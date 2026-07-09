import React from 'react';
import { motion } from 'motion/react';
import { Keyboard, Play, Zap, Flame, Sparkles, Music } from 'lucide-react';
import { SoundEffect } from '../types';

interface SoundButtonProps {
  key?: string;
  sound: SoundEffect;
  isPlaying: boolean;
  onPlay: (sound: SoundEffect) => void;
  onStopIndividual: (soundId: string) => void;
  keyboardShortcutsEnabled: boolean;
}

export default function SoundButton({
  sound,
  isPlaying,
  onPlay,
  onStopIndividual,
  keyboardShortcutsEnabled,
}: SoundButtonProps) {
  // Category-specific icons
  const getIcon = () => {
    switch (sound.category) {
      case 'retro':
        return <Flame id={`icon-retro-${sound.id}`} className="w-5 h-5" />;
      case 'synth':
        return <Zap id={`icon-synth-${sound.id}`} className="w-5 h-5" />;
      case 'chords':
        return <Sparkles id={`icon-chords-${sound.id}`} className="w-5 h-5" />;
      case 'percussion':
        return <Music id={`icon-perc-${sound.id}`} className="w-5 h-5" />;
      default:
        return <Zap id={`icon-def-${sound.id}`} className="w-5 h-5" />;
    }
  };

  return (
    <motion.button
      id={`sound-btn-${sound.id}`}
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onPlay(sound)}
      className={`relative overflow-hidden rounded-3xl p-5 text-left transition-all duration-300 cursor-pointer flex flex-col justify-between group h-36 ${
        isPlaying
          ? `bg-gradient-to-br ${sound.color} text-slate-950 border-transparent shadow-[0_0_25px_rgba(14,165,233,0.3)] ring-2 ring-sky-400`
          : 'bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 hover:border-slate-600 text-slate-200'
      }`}
    >
      {/* Top row: Icon and Keyboard Shortcut key indicator */}
      <div id={`top-row-${sound.id}`} className="flex justify-between items-start w-full z-10">
        <div
          id={`icon-container-${sound.id}`}
          className={`p-2 rounded-xl transition-all duration-300 ${
            isPlaying
              ? 'bg-slate-950/20 text-slate-950'
              : 'bg-slate-800/80 text-slate-400 group-hover:text-sky-400 group-hover:bg-slate-800'
          }`}
        >
          {getIcon()}
        </div>

        {keyboardShortcutsEnabled && sound.shortcut && (
          <div
            id={`shortcut-${sound.id}`}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[9px] font-mono font-black uppercase tracking-wider border transition-colors ${
              isPlaying
                ? 'bg-slate-950/10 border-slate-950/20 text-slate-900'
                : 'bg-slate-800/40 border-slate-800 text-slate-500 group-hover:border-slate-700 group-hover:text-slate-400'
            }`}
            title={`Press "${sound.shortcut}" to play`}
          >
            <Keyboard id={`shortcut-key-icon-${sound.id}`} className="w-3 h-3 opacity-60" />
            <span>{sound.shortcut}</span>
          </div>
        )}
      </div>

      {/* Middle row: Name and description */}
      <div id={`middle-row-${sound.id}`} className="mt-3 z-10">
        <h3
          id={`name-${sound.id}`}
          className={`font-black text-lg leading-none uppercase tracking-tight transition-colors duration-200 ${
            isPlaying ? 'text-slate-950' : 'text-white group-hover:text-sky-400'
          }`}
        >
          {sound.name}
        </h3>
        <p
          id={`desc-${sound.id}`}
          className={`text-[11px] mt-1 line-clamp-1 leading-tight font-medium ${
            isPlaying ? 'text-slate-800/80' : 'text-slate-500 group-hover:text-slate-400'
          }`}
        >
          {sound.description}
        </p>
      </div>

      {/* Bottom row: Playing pulse indicator or category badge */}
      <div id={`bottom-row-${sound.id}`} className="mt-2 flex items-center justify-between w-full z-10">
        <span
          id={`category-${sound.id}`}
          className={`text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md border ${
            isPlaying
              ? 'bg-slate-950/10 border-slate-950/20 text-slate-900'
              : 'bg-slate-800/30 border-slate-800/60 text-slate-400'
          }`}
        >
          {sound.category}
        </span>

        {isPlaying ? (
          <div id={`playing-wave-${sound.id}`} className="flex items-end gap-0.5 h-3">
            <span className="w-0.5 bg-slate-950 animate-[bounce_0.8s_infinite_100ms] h-full rounded" />
            <span className="w-0.5 bg-slate-950 animate-[bounce_0.8s_infinite_200ms] h-2/3 rounded" />
            <span className="w-0.5 bg-slate-950 animate-[bounce_0.8s_infinite_300ms] h-full rounded" />
            <span className="w-0.5 bg-slate-950 animate-[bounce_0.8s_infinite_150ms] h-1/2 rounded" />
          </div>
        ) : (
          <Play
            id={`play-icon-hover-${sound.id}`}
            className="w-3.5 h-3.5 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          />
        )}
      </div>
    </motion.button>
  );
}
