import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Play, Square, Timer, Sparkles, Volume2 } from 'lucide-react';

interface SequencerPanelProps {
  audioContext: AudioContext | null;
  masterGainNode: GainNode | null;
  onSoundTriggered: () => void;
}

export default function SequencerPanel({ audioContext, masterGainNode, onSoundTriggered }: SequencerPanelProps) {
  const [bpm, setBpm] = useState(120);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // 8 steps, 4 tracks (0 = Kick, 1 = Snare, 2 = Hat, 3 = Laser)
  const [grid, setGrid] = useState<boolean[][]>([
    [true, false, false, false, true, false, false, false], // Kick
    [false, false, true, false, false, false, true, false], // Snare
    [true, true, true, true, true, true, true, true],       // Hat
    [false, false, false, true, false, false, false, false], // Laser
  ]);

  const intervalIdRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const tracks = [
    { name: 'Synthesized Kick', color: 'bg-sky-500' },
    { name: 'Arcade Snare', color: 'bg-emerald-400' },
    { name: 'Metallic Hi-Hat', color: 'bg-violet-400' },
    { name: 'Retro Zap', color: 'bg-amber-400' },
  ];

  // Custom synthesized drum triggers
  const playKick = (ctx: AudioContext, dest: AudioNode) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(dest);

    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.15);

    gain.gain.setValueAtTime(1.0, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    osc.start(now);
    osc.stop(now + 0.16);
  };

  const playSnare = (ctx: AudioContext, dest: AudioNode) => {
    // Generate pseudo white-noise snare using high-pass filtered triangle waves & sweep
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.connect(gain);
    gain.connect(dest);

    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(1000, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.1);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    osc.start(now);
    osc.stop(now + 0.13);
  };

  const playHat = (ctx: AudioContext, dest: AudioNode) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.connect(gain);
    gain.connect(dest);

    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(10000, now); // Ultra-high pitch

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

    osc.start(now);
    osc.stop(now + 0.06);
  };

  const playZap = (ctx: AudioContext, dest: AudioNode) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.connect(gain);
    gain.connect(dest);

    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.15);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    osc.start(now);
    osc.stop(now + 0.16);
  };

  const triggerInstrument = (trackIdx: number) => {
    if (!audioContext || !masterGainNode) return;
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    try {
      if (trackIdx === 0) playKick(audioContext, masterGainNode);
      else if (trackIdx === 1) playSnare(audioContext, masterGainNode);
      else if (trackIdx === 2) playHat(audioContext, masterGainNode);
      else if (trackIdx === 3) playZap(audioContext, masterGainNode);
      onSoundTriggered();
    } catch (e) {
      console.warn('Sequencer sound trigger failed:', e);
    }
  };

  // Run the clock cycle
  useEffect(() => {
    if (isPlaying) {
      const intervalMs = (60 / bpm / 2) * 1000; // Half-beat steps (eighth notes)
      
      intervalIdRef.current = window.setInterval(() => {
        const step = stepRef.current;
        setCurrentStep(step);

        // Check each track for active step trigger
        for (let trackIdx = 0; trackIdx < 4; trackIdx++) {
          if (grid[trackIdx][step]) {
            triggerInstrument(trackIdx);
          }
        }

        // Increment step safely
        stepRef.current = (step + 1) % 8;
      }, intervalMs);
    } else {
      if (intervalIdRef.current) {
        clearInterval(intervalIdRef.current);
      }
      stepRef.current = 0;
      setCurrentStep(0);
    }

    return () => {
      if (intervalIdRef.current) {
        clearInterval(intervalIdRef.current);
      }
    };
  }, [isPlaying, bpm, grid, audioContext, masterGainNode]);

  const toggleStep = (trackIdx: number, stepIdx: number) => {
    const newGrid = grid.map((row, rIdx) => 
      row.map((cell, sIdx) => (rIdx === trackIdx && sIdx === stepIdx ? !cell : cell))
    );
    setGrid(newGrid);
  };

  const clearGrid = () => {
    setGrid([
      [false, false, false, false, false, false, false, false],
      [false, false, false, false, false, false, false, false],
      [false, false, false, false, false, false, false, false],
      [false, false, false, false, false, false, false, false],
    ]);
  };

  return (
    <div id="sequencer-root-panel" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col gap-5">
      
      {/* Sequencer Toolbar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/20">
            <Timer className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-black text-white uppercase tracking-tight text-base leading-none">8-Step Pattern Sequencer</h2>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-1">Real-time synthesized rhythm builder</p>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-3">
          {/* BPM Slider */}
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-850">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">TEMPO</span>
            <input
              type="range"
              min="60"
              max="200"
              value={bpm}
              onChange={(e) => setBpm(parseInt(e.target.value))}
              className="w-16 sm:w-24 h-1 bg-slate-800 rounded accent-sky-500 appearance-none cursor-pointer"
            />
            <span className="text-xs font-mono font-bold text-sky-400 w-8 text-right">{bpm}</span>
          </div>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer border transition-all ${
              isPlaying
                ? 'bg-amber-500 text-slate-950 border-transparent shadow-[0_0_15px_rgba(245,158,11,0.25)]'
                : 'bg-sky-500 text-slate-950 border-transparent shadow-[0_0_15px_rgba(56,189,248,0.25)]'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                Stop Loop
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                Loop Beat
              </>
            )}
          </button>

          <button
            onClick={clearGrid}
            className="px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-white border border-slate-800 hover:border-slate-600 bg-slate-950 cursor-pointer"
          >
            Clear Grid
          </button>
        </div>
      </div>

      {/* Grid View of Sequencer Steps */}
      <div className="flex flex-col gap-3 pt-2">
        
        {/* Step Numbers Indicators Row */}
        <div className="grid grid-cols-12 items-center text-center gap-2">
          <div className="col-span-3 text-left">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">SYNTH CHANNEL</span>
          </div>
          <div className="col-span-9 grid grid-cols-8 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((num, i) => (
              <div
                key={num}
                className={`text-[9px] font-mono font-bold py-1 rounded-md transition-colors ${
                  isPlaying && currentStep === i
                    ? 'text-sky-400 bg-slate-800 font-black'
                    : 'text-slate-600'
                }`}
              >
                {num}
              </div>
            ))}
          </div>
        </div>

        {/* Channel Rows */}
        {grid.map((row, trackIdx) => (
          <div key={trackIdx} className="grid grid-cols-12 items-center gap-2">
            
            {/* Instrument label */}
            <button
              onClick={() => triggerInstrument(trackIdx)}
              className="col-span-3 text-left flex items-center gap-2 group cursor-pointer"
            >
              <div className={`w-2 h-2 rounded-full ${tracks[trackIdx].color}`} />
              <span className="text-xs font-bold text-slate-300 group-hover:text-sky-400 transition-colors uppercase tracking-tight truncate">
                {tracks[trackIdx].name}
              </span>
            </button>

            {/* Steps pads */}
            <div className="col-span-9 grid grid-cols-8 gap-2">
              {row.map((active, stepIdx) => {
                const isCurrent = isPlaying && currentStep === stepIdx;
                return (
                  <button
                    key={stepIdx}
                    onClick={() => toggleStep(trackIdx, stepIdx)}
                    className={`h-11 rounded-xl cursor-pointer border transition-all ${
                      active
                        ? isCurrent
                          ? 'bg-sky-400 border-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.4)]'
                          : `${tracks[trackIdx].color} border-transparent text-slate-950`
                        : isCurrent
                          ? 'bg-slate-800 border-slate-700'
                          : 'bg-slate-950/80 border-slate-850 hover:border-slate-700'
                    }`}
                    title={`Toggle Channel ${trackIdx + 1} Step ${stepIdx + 1}`}
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full mx-auto transition-transform ${
                        active
                          ? 'scale-150 bg-slate-950/80'
                          : 'scale-100 bg-slate-800/40'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

          </div>
        ))}

      </div>

      <div className="flex items-center gap-1.5 bg-slate-950/40 p-3 rounded-xl border border-slate-850 mt-1">
        <Sparkles className="w-4 h-4 text-sky-400" />
        <span className="text-[10px] text-slate-500 leading-none uppercase tracking-wider font-bold">
          Tip: Hit &quot;Loop Beat&quot; and toggle notes to program retro rhythm matrices live.
        </span>
      </div>

    </div>
  );
}
