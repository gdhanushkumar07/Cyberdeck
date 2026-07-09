import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Music, Zap, Settings2, Sliders, Play, Keyboard } from 'lucide-react';

interface SynthCustomizerProps {
  audioContext: AudioContext | null;
  masterGainNode: GainNode | null;
  onSoundTriggered: () => void;
}

export default function SynthCustomizer({ audioContext, masterGainNode, onSoundTriggered }: SynthCustomizerProps) {
  const [oscType, setOscType] = useState<OscillatorType>('sine');
  const [frequency, setFrequency] = useState(440); // A4
  const [attack, setAttack] = useState(0.1);
  const [decay, setDecay] = useState(0.2);
  const [sustain, setSustain] = useState(0.5);
  const [release, setRelease] = useState(0.4);
  const [isPlaying, setIsPlaying] = useState(false);

  // Trigger synth note with selected ADSR and wave settings
  const triggerCustomSynth = () => {
    if (!audioContext || !masterGainNode) return;

    // Resume context if suspended
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    try {
      const osc = audioContext.createOscillator();
      const envelope = audioContext.createGain();

      osc.type = oscType;
      osc.frequency.value = frequency;

      // Connect graph
      osc.connect(envelope);
      envelope.connect(masterGainNode);

      const now = audioContext.currentTime;

      // ADSR Envelope
      envelope.gain.setValueAtTime(0, now);
      // Attack
      envelope.gain.linearRampToValueAtTime(1.0, now + attack);
      // Decay to Sustain
      envelope.gain.setTargetAtTime(sustain, now + attack, decay);
      
      // Stop node
      const noteDuration = attack + decay + 0.8;
      
      osc.start(now);
      
      // Trigger release
      envelope.gain.setValueAtTime(sustain, now + noteDuration);
      envelope.gain.setTargetAtTime(0, now + noteDuration, release);

      osc.stop(now + noteDuration + release * 4);

      // Increment stats
      onSoundTriggered();

      // Simple visual animation trigger
      setIsPlaying(true);
      setTimeout(() => setIsPlaying(false), (noteDuration + release) * 1000);
    } catch (err) {
      console.error('Failed to trigger synth customizer node:', err);
    }
  };

  const presetNotes = [
    { name: 'C4', freq: 261.63 },
    { name: 'D4', freq: 293.66 },
    { name: 'E4', freq: 329.63 },
    { name: 'F4', freq: 349.23 },
    { name: 'G4', freq: 392.00 },
    { name: 'A4', freq: 440.00 },
    { name: 'B4', freq: 493.88 },
    { name: 'C5', freq: 523.25 },
  ];

  return (
    <div id="synth-lab-section" className="grid grid-cols-1 md:grid-cols-12 gap-6">
      
      {/* Left Column: Waveform Selection & ADSR Enveloper */}
      <div className="md:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-5 shadow-xl">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <Settings2 className="w-5 h-5 text-sky-400" />
          <h2 className="font-black text-white uppercase tracking-tight text-base">Signal Synthesizer Engine</h2>
        </div>

        {/* Waveform Buttons */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Oscillator Waveform</span>
          <div className="grid grid-cols-4 gap-2">
            {(['sine', 'square', 'triangle', 'sawtooth'] as OscillatorType[]).map((type) => (
              <button
                key={type}
                onClick={() => setOscType(type)}
                className={`px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer border transition-all ${
                  oscType === type
                    ? 'bg-sky-500 text-slate-950 border-transparent shadow-[0_0_15px_rgba(56,189,248,0.25)]'
                    : 'bg-slate-950 border-slate-850 hover:bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Frequency Dial Slider */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider">
            <span className="text-slate-500 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-slate-400" /> Oscillator Frequency
            </span>
            <span className="text-sky-400 font-mono">{frequency.toFixed(1)} Hz</span>
          </div>
          <input
            type="range"
            min="60"
            max="1200"
            step="1"
            value={frequency}
            onChange={(e) => setFrequency(parseInt(e.target.value))}
            className="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
        </div>

        {/* ADSR Envelope Controls */}
        <div className="flex flex-col gap-3">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">ADSR Envelope Editor</span>
          
          <div className="grid grid-cols-2 gap-4">
            {/* Attack */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>ATTACK (A)</span>
                <span className="text-sky-400">{attack.toFixed(2)}s</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="1.5"
                step="0.05"
                value={attack}
                onChange={(e) => setAttack(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-850 rounded appearance-none cursor-pointer accent-sky-500"
              />
            </div>

            {/* Decay */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>DECAY (D)</span>
                <span className="text-sky-400">{decay.toFixed(2)}s</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="1.5"
                step="0.05"
                value={decay}
                onChange={(e) => setDecay(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-850 rounded appearance-none cursor-pointer accent-sky-500"
              />
            </div>

            {/* Sustain */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>SUSTAIN (S)</span>
                <span className="text-sky-400">{Math.round(sustain * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={sustain}
                onChange={(e) => setSustain(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-850 rounded appearance-none cursor-pointer accent-sky-500"
              />
            </div>

            {/* Release */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>RELEASE (R)</span>
                <span className="text-sky-400">{release.toFixed(2)}s</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="2.0"
                step="0.05"
                value={release}
                onChange={(e) => setRelease(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-850 rounded appearance-none cursor-pointer accent-sky-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Key trigger / Preset notes */}
      <div className="md:col-span-5 flex flex-col gap-6">
        
        {/* Play trigger pad */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex-1 flex flex-col justify-between relative overflow-hidden group">
          <div
            className={`absolute inset-0 bg-gradient-to-tr from-sky-500/10 to-transparent opacity-0 transition-opacity duration-300 ${
              isPlaying ? 'opacity-100' : ''
            }`}
          />

          <div className="flex justify-between items-start z-10">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-sky-400" />
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Master Synthesizer Trigger</span>
            </div>
            {isPlaying && (
              <span className="text-[9px] font-black uppercase tracking-wider text-sky-400 bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800 animate-pulse">
                OSC ACTIVE
              </span>
            )}
          </div>

          <div className="flex flex-col items-center justify-center my-6 z-10">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={triggerCustomSynth}
              className={`w-24 h-24 rounded-full flex items-center justify-center cursor-pointer transition-all ${
                isPlaying
                  ? 'bg-sky-500 text-slate-950 shadow-[0_0_30px_rgba(56,189,248,0.5)]'
                  : 'bg-slate-950 border border-slate-850 text-sky-400 hover:border-sky-500/50 hover:bg-slate-900'
              }`}
            >
              <Play className="w-8 h-8 fill-current ml-1" />
            </motion.button>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-4">Press to trigger wave</span>
          </div>

          <div className="text-[10px] text-slate-500 leading-relaxed z-10 border-t border-slate-850 pt-3">
            Custom notes generated here bypass the soundboard samples and build completely raw waveforms with pure audio science.
          </div>
        </div>

        {/* Keyboard Quick Presets */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-3">
            <Keyboard className="w-4 h-4 text-sky-400" />
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Calibration Notes (Hz)</span>
          </div>
          
          <div className="grid grid-cols-4 gap-1.5">
            {presetNotes.map((note) => (
              <button
                key={note.name}
                onClick={() => setFrequency(note.freq)}
                className={`py-2 rounded-xl text-xs font-bold font-mono transition-all border cursor-pointer ${
                  frequency === note.freq
                    ? 'bg-sky-500 text-slate-950 border-transparent'
                    : 'bg-slate-950 border-slate-850 hover:border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <div>{note.name}</div>
                <div className="text-[8px] opacity-60 font-medium leading-none mt-0.5">{Math.round(note.freq)}</div>
              </button>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
