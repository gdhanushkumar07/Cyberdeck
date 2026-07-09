import React from 'react';
import { Volume2, VolumeX, Volume1, Sliders, Music, Timer } from 'lucide-react';

interface VolumeControlProps {
  volume: number;
  onVolumeChange: (val: number) => void;
  pitchMultiplier: number;
  onPitchChange: (val: number) => void;
  durationMultiplier: number;
  onDurationChange: (val: number) => void;
  keyboardShortcutsEnabled: boolean;
  onToggleShortcuts: () => void;
}

export default function VolumeControl({
  volume,
  onVolumeChange,
  pitchMultiplier,
  onPitchChange,
  durationMultiplier,
  onDurationChange,
  keyboardShortcutsEnabled,
  onToggleShortcuts,
}: VolumeControlProps) {
  const getVolumeIcon = () => {
    if (volume === 0) return <VolumeX id="volume-icon-mute" className="w-5 h-5 text-slate-400" />;
    if (volume < 0.4) return <Volume1 id="volume-icon-low" className="w-5 h-5 text-slate-500" />;
    return <Volume2 id="volume-icon-high" className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />;
  };

  const handleMuteToggle = () => {
    if (volume > 0) {
      onVolumeChange(0);
    } else {
      onVolumeChange(0.7);
    }
  };

  return (
    <div id="volume-control-panel" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col gap-6">
      <div id="volume-header" className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <Sliders id="sliders-icon" className="w-5 h-5 text-sky-400" />
        <h2 id="volume-title" className="font-black text-white uppercase tracking-tight text-lg">Synth Master Controls</h2>
      </div>

      {/* Row 1: Master Volume Control */}
      <div id="volume-row" className="flex flex-col gap-2">
        <div id="volume-labels" className="flex justify-between items-center text-xs font-black uppercase tracking-wider">
          <span id="volume-label-title" className="text-slate-400 flex items-center gap-1.5">
            Master Volume
          </span>
          <span id="volume-val-badge" className="text-sky-400 font-mono text-xs bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
            {Math.round(volume * 100)}%
          </span>
        </div>
        <div id="volume-slider-container" className="flex items-center gap-3">
          <button
            id="mute-toggle-btn"
            onClick={handleMuteToggle}
            className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-sky-400 transition-colors border border-slate-800 cursor-pointer"
            title={volume === 0 ? "Unmute" : "Mute"}
          >
            {getVolumeIcon()}
          </button>
          <input
            id="master-volume-slider"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="flex-1 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
        </div>
      </div>

      {/* Row 2: Pitch Modulation (Creative addition) */}
      <div id="pitch-row" className="flex flex-col gap-2">
        <div id="pitch-labels" className="flex justify-between items-center text-xs font-black uppercase tracking-wider">
          <span id="pitch-label-title" className="text-slate-400 flex items-center gap-1.5">
            <Music id="pitch-icon" className="w-4 h-4 text-slate-500" />
            Pitch Shift (Key)
          </span>
          <span id="pitch-val-badge" className="text-sky-400 font-mono text-xs bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
            {pitchMultiplier.toFixed(2)}x
          </span>
        </div>
        <div id="pitch-slider-container" className="flex items-center gap-3">
          <input
            id="pitch-modifier-slider"
            type="range"
            min="0.25"
            max="2.5"
            step="0.05"
            value={pitchMultiplier}
            onChange={(e) => onPitchChange(parseFloat(e.target.value))}
            className="flex-1 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
          <button
            id="pitch-reset-btn"
            onClick={() => onPitchChange(1.0)}
            disabled={pitchMultiplier === 1.0}
            className="px-2.5 py-1 text-xs font-black uppercase tracking-wider rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Row 3: Sound Duration Modulation */}
      <div id="duration-row" className="flex flex-col gap-2">
        <div id="duration-labels" className="flex justify-between items-center text-xs font-black uppercase tracking-wider">
          <span id="duration-label-title" className="text-slate-400 flex items-center gap-1.5">
            <Timer id="duration-icon" className="w-4 h-4 text-slate-500" />
            Tempo / Decay Mult
          </span>
          <span id="duration-val-badge" className="text-sky-400 font-mono text-xs bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
            {durationMultiplier.toFixed(2)}x
          </span>
        </div>
        <div id="duration-slider-container" className="flex items-center gap-3">
          <input
            id="duration-modifier-slider"
            type="range"
            min="0.25"
            max="3.0"
            step="0.05"
            value={durationMultiplier}
            onChange={(e) => onDurationChange(parseFloat(e.target.value))}
            className="flex-1 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
          <button
            id="duration-reset-btn"
            onClick={() => onDurationChange(1.0)}
            disabled={durationMultiplier === 1.0}
            className="px-2.5 py-1 text-xs font-black uppercase tracking-wider rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Row 4: Shortcuts Keyboard Toggle */}
      <div id="shortcuts-toggle-row" className="flex items-center justify-between border-t border-slate-800 pt-4 mt-2">
        <div id="shortcuts-toggle-info">
          <p id="shortcuts-toggle-title" className="text-sm font-black uppercase tracking-tight text-white">Keyboard Shortcuts</p>
          <p id="shortcuts-toggle-desc" className="text-xs text-slate-500">Trigger sounds with keyboard letters</p>
        </div>
        <button
          id="toggle-shortcuts-btn"
          onClick={onToggleShortcuts}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            keyboardShortcutsEnabled ? 'bg-sky-500' : 'bg-slate-800'
          }`}
        >
          <span
            id="toggle-shortcuts-knob"
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              keyboardShortcutsEnabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  );
}
