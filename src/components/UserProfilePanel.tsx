import React from 'react';
import { motion } from 'motion/react';
import { User, Shield, Radio, Cpu, RefreshCw, Key } from 'lucide-react';
import { UserProfile } from '../types';

interface UserProfilePanelProps {
  profile: UserProfile | null;
  soundsTriggeredCount: number;
  isAudioEngineReady: boolean;
  activeNodesCount: number;
  onResetProfile: () => void;
}

export default function UserProfilePanel({
  profile,
  soundsTriggeredCount,
  isAudioEngineReady,
  activeNodesCount,
  onResetProfile,
}: UserProfilePanelProps) {
  if (!profile) return null;

  return (
    <div id="user-profile-panel-root" className="grid grid-cols-1 md:grid-cols-12 gap-6">
      
      {/* Hacker ID Credentials Card */}
      <div className="md:col-span-6 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-sky-400" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Node Identity Card</span>
            </div>
            <span className="text-[9px] font-mono font-bold text-sky-400 px-2 py-0.5 rounded-md bg-sky-500/10 border border-sky-500/20">
              {profile.role}
            </span>
          </div>

          <div className="flex items-center gap-4 mt-2">
            <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-sky-400 font-mono font-bold text-xl shadow-inner uppercase">
              {profile.name.substring(0, 2)}
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-tight leading-none">
                {profile.name}
              </h2>
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-1.5 flex items-center gap-1">
                <span>Access Granted</span>
              </p>
            </div>
          </div>

          {/* Config Parameters list */}
          <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3.5 rounded-2xl border border-slate-850 mt-2 text-xs font-mono">
            <div>
              <span className="text-slate-500 block text-[9px] font-sans font-black uppercase tracking-wider">Calibration Color</span>
              <span className="text-slate-200 capitalize font-bold">{profile.themeColor} Neon</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px] font-sans font-black uppercase tracking-wider">Osc Waveform preference</span>
              <span className="text-slate-200 capitalize font-bold">{profile.favoriteWave}</span>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-850 flex items-center justify-between">
          <span className="text-[10px] font-mono text-slate-500 uppercase">System calibrator ID: {profile.name.length * 77}</span>
          <button
            onClick={onResetProfile}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider text-slate-400 hover:text-white border border-slate-800 hover:border-slate-600 bg-slate-950 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            Recalibrate deck
          </button>
        </div>
      </div>

      {/* Cyberdeck Diagnostic Telemetry */}
      <div className="md:col-span-6 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-sky-400" />
            <h3 className="font-black text-white uppercase tracking-tight text-sm">Diagnostic Telemetry</h3>
          </div>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          
          {/* Stat 1: Total Triggered sounds */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">Sonic Triggers Count</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-white font-mono">{soundsTriggeredCount}</span>
              <span className="text-[10px] text-slate-500 font-mono">Pads</span>
            </div>
          </div>

          {/* Stat 2: Active Node instances */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">Active Audio Nodes</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-sky-400 font-mono">{activeNodesCount}</span>
              <span className="text-[10px] text-slate-500 font-mono">OSCs</span>
            </div>
          </div>

          {/* Stat 3: Deck engine status */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">Node Audio Latency</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-black text-white font-mono">5.2</span>
              <span className="text-[10px] text-slate-500 font-mono">ms (ASIO)</span>
            </div>
          </div>

          {/* Stat 4: Audio Engine ready status */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">Hardware Access</span>
            <div className="flex items-center gap-1.5 mt-1">
              <span className={`w-2 h-2 rounded-full ${isAudioEngineReady ? 'bg-emerald-400 animate-pulse' : 'bg-amber-500'}`} />
              <span className="text-xs font-black uppercase tracking-wider font-mono text-slate-300">
                {isAudioEngineReady ? 'ONLINE' : 'SUSPENDED'}
              </span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
