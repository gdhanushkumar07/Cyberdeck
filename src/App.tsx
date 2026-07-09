import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  VolumeX,
  Square,
  Search,
  SlidersHorizontal,
  Info,
  Radio,
  Keyboard,
  Sparkles,
  HelpCircle,
  X,
  Plus,
  Play
} from 'lucide-react';

import { SoundEffect, UserProfile } from './types';
import { soundEffectsDefinitions, ActiveSoundInstance } from './utils/audio';
import SoundButton from './components/SoundButton';
import VolumeControl from './components/VolumeControl';
import DemoLinkSubmit from './components/DemoLinkSubmit';

// New Modular Sub-Components
import OnboardingScreen from './components/OnboardingScreen';
import SynthCustomizer from './components/SynthCustomizer';
import SequencerPanel from './components/SequencerPanel';
import UserProfilePanel from './components/UserProfilePanel';

export default function App() {
  // User Profile details
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [soundsTriggeredCount, setSoundsTriggeredCount] = useState<number>(0);

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState<'soundboard' | 'sequencer' | 'synth-lab' | 'profile'>('soundboard');

  // Load profile from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('cyberdeck_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setProfile(parsed);
        if (parsed.soundsTriggered) {
          setSoundsTriggeredCount(parsed.soundsTriggered);
        }
      } catch (e) {
        console.error('Failed to parse saved profile:', e);
      }
    }
  }, []);

  const handleOnboardingComplete = (newProfile: UserProfile) => {
    setProfile(newProfile);
    localStorage.setItem('cyberdeck_profile', JSON.stringify(newProfile));
  };

  const handleResetProfile = () => {
    setProfile(null);
    setSoundsTriggeredCount(0);
    localStorage.removeItem('cyberdeck_profile');
  };

  // Audio API state references
  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainNodeRef = useRef<GainNode | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);

  // Sound modulation modifiers
  const [volume, setVolume] = useState<number>(0.7);
  const [pitchMultiplier, setPitchMultiplier] = useState<number>(1.0);
  const [durationMultiplier, setDurationMultiplier] = useState<number>(1.0);
  const [keyboardShortcutsEnabled, setKeyboardShortcutsEnabled] = useState<boolean>(true);

  // Web Audio activation state
  const [isAudioEngineReady, setIsAudioEngineReady] = useState<boolean>(false);

  // Active instances management
  const [activeInstances, setActiveInstances] = useState<ActiveSoundInstance[]>([]);
  const activeInstancesRef = useRef<ActiveSoundInstance[]>([]);

  // UI Search and Filter States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Panic button feedback trigger
  const [isPanicTriggered, setIsPanicTriggered] = useState<boolean>(false);

  // Info modal toggle
  const [showInfoModal, setShowInfoModal] = useState<boolean>(false);

  // Synchronize activeInstances state with the ref to prevent closure capture bugs in key listeners
  useEffect(() => {
    activeInstancesRef.current = activeInstances;
  }, [activeInstances]);

  // Synchronize master gain with the volume state
  useEffect(() => {
    if (masterGainNodeRef.current && audioContextRef.current) {
      // Set value with a small exponential transition to avoid clicking/popping artifacts
      masterGainNodeRef.current.gain.setTargetAtTime(volume, audioContextRef.current.currentTime, 0.01);
    }
  }, [volume]);

  /**
   * Initializes or returns the audio graph singleton.
   * Guarantees safe lazy initiation inside browser user-interaction boundaries.
   */
  const initAudioEngine = (): { ctx: AudioContext; gain: GainNode; analyser: AnalyserNode } => {
    if (!audioContextRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const gain = ctx.createGain();
      const analyser = ctx.createAnalyser();

      analyser.fftSize = 256;
      gain.gain.setValueAtTime(volume, ctx.currentTime);

      // Connect graph: oscillators -> master gain -> analyser -> speakers (destination)
      gain.connect(analyser);
      analyser.connect(ctx.destination);

      audioContextRef.current = ctx;
      masterGainNodeRef.current = gain;
      analyserNodeRef.current = analyser;
      setIsAudioEngineReady(true);
      return { ctx, gain, analyser };
    }

    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
      setIsAudioEngineReady(true);
    }

    return {
      ctx: audioContextRef.current,
      gain: masterGainNodeRef.current!,
      analyser: analyserNodeRef.current!,
    };
  };

  /**
   * Plays a synthesized sound effect and registers its active state.
   */
  const playSound = (sound: SoundEffect) => {
    try {
      const { ctx, gain } = initAudioEngine();

      // Create a unique playback instance ID
      const instanceId = `${sound.id}-${Date.now()}-${Math.random()}`;

      // Trigger synthesizer play which handles scheduled oscillator stop internally
      const playControl = sound.play(ctx, gain, durationMultiplier, pitchMultiplier);

      const newInstance: ActiveSoundInstance = {
        id: instanceId,
        soundId: sound.id,
        stop: () => {
          try {
            playControl.stop();
          } catch (err) {
            console.error('Failed to stop osc node', err);
          }
          // Remove instance from active list
          setActiveInstances((prev) => prev.filter((inst) => inst.id !== instanceId));
        },
      };

      // Register instance
      setActiveInstances((prev) => [...prev, newInstance]);

      // Increment triggered sounds count and update local storage if profile exists
      setSoundsTriggeredCount((prevCount) => {
        const nextCount = prevCount + 1;
        if (profile) {
          const updatedProfile = { ...profile, soundsTriggered: nextCount };
          localStorage.setItem('cyberdeck_profile', JSON.stringify(updatedProfile));
        }
        return nextCount;
      });

      // Calculate approximate decay end time to automatically clean up active state in React
      // Adding safety pad of 2 seconds
      const maxDurationSec = 2.0 * durationMultiplier;
      setTimeout(() => {
        setActiveInstances((prev) => prev.filter((inst) => inst.id !== instanceId));
      }, maxDurationSec * 1000);

    } catch (error) {
      console.error('Audio playback initiation failed:', error);
    }
  };

  /**
   * Stops all currently playing sound oscillators.
   */
  const stopAllSounds = () => {
    setIsPanicTriggered(true);
    setTimeout(() => setIsPanicTriggered(false), 400);

    const instances = activeInstancesRef.current;
    instances.forEach((inst) => {
      try {
        inst.stop();
      } catch (err) {
        console.error('Failed stopping instance', err);
      }
    });

    setActiveInstances([]);
  };

  // Keyboard Event Shortcut Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!keyboardShortcutsEnabled) return;

      // Ignore shortcuts when user is typing in form inputs (critical UX protection)
      const targetTag = (e.target as HTMLElement)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) {
        return;
      }

      // Check if pressed key matches any registered sound shortcut
      const keyUpper = e.key.toUpperCase();
      const matchedSound = soundEffectsDefinitions.find(
        (sound) => sound.shortcut.toUpperCase() === keyUpper
      );

      if (matchedSound) {
        e.preventDefault();
        // Resolve correctly typed sound context
        const soundEffect: SoundEffect = {
          ...matchedSound,
          play: matchedSound.play,
        };
        playSound(soundEffect);
      } else if (e.key === 'Escape' || e.key === ' ') {
        // Spacebar or Escape acts as general Stop All panic button
        e.preventDefault();
        stopAllSounds();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [keyboardShortcutsEnabled, pitchMultiplier, durationMultiplier]);

  // Categories helper
  const categories = [
    { id: 'all', name: 'All Effects' },
    { id: 'retro', name: 'Retro Arcade' },
    { id: 'synth', name: 'Synth FX' },
    { id: 'chords', name: 'Melodic Chords' },
    { id: 'percussion', name: 'Percussion' },
  ];

  // Filter sound effects list based on category and search query
  const filteredSounds = soundEffectsDefinitions.filter((sound) => {
    const matchesCategory = selectedCategory === 'all' || sound.category === selectedCategory;
    const matchesSearch =
      sound.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sound.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Check if any sound is currently visually rendering an active playing state
  const isPlayingAny = activeInstances.length > 0;

  if (profile === null) {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  return (
    <div id="soundboard-app-root" className="min-h-screen bg-slate-950 text-slate-200 py-10 px-4 md:px-8 font-sans transition-colors duration-300 selection:bg-sky-500/30">
      <div id="app-container" className="max-w-7xl mx-auto flex flex-col gap-6">
        
        {/* Top Header Panel */}
        <header id="soundboard-header" className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-800 pb-6">
          <div id="logo-block" className="flex items-center gap-3">
            <div id="logo-icon-wrapper" className="p-3.5 rounded-2xl bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20 animate-pulse">
              <Radio id="main-radio-icon" className="w-6 h-6 animate-pulse" />
            </div>
            <div id="logo-text-wrapper">
              <h1 id="app-title" className="text-2xl md:text-3xl font-black tracking-tight text-white uppercase flex items-center gap-2">
                Synthesizer Soundboard
              </h1>
              <p id="app-subtitle" className="text-[10px] font-black tracking-widest uppercase text-slate-500 mt-1">
                Real-time High-Fidelity Waveform Synthesizers
              </p>
            </div>
          </div>

          {/* Quick Header Controls */}
          <div id="header-controls" className="flex items-center gap-3 flex-wrap">
            {/* Audio Engine Status indicator */}
            <div
              id="engine-status-badge"
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-wider border ${
                isAudioEngineReady
                  ? 'bg-slate-900 text-emerald-400 border-slate-800'
                  : 'bg-slate-900 text-amber-500 border-slate-800'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isAudioEngineReady ? 'bg-emerald-400 animate-pulse' : 'bg-amber-500'}`} />
              <span>{isAudioEngineReady ? 'Audio Engine: Active' : 'Audio Engine: Idle'}</span>
            </div>

            {/* Quick manual activation if suspended */}
            {!isAudioEngineReady && (
              <button
                id="activate-audio-btn"
                onClick={() => initAudioEngine()}
                className="px-4 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-slate-950 font-black uppercase tracking-wider text-[10px] cursor-pointer transition-all"
              >
                Connect Audio
              </button>
            )}

            <button
              id="info-modal-trigger"
              onClick={() => setShowInfoModal(true)}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 cursor-pointer transition-colors"
              title="Soundboard Information"
            >
              <Info id="info-btn-icon" className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Global Navigation Tabs (Hackathon Cyberdeck Sections) */}
        <div id="dashboard-sections-nav" className="grid grid-cols-2 md:grid-cols-4 gap-2 border-b border-slate-800 pb-3">
          {[
            { id: 'soundboard', name: 'Sonic Sampleboard' },
            { id: 'sequencer', name: 'Rhythm Sequencer' },
            { id: 'synth-lab', name: 'Custom Signal Lab' },
            { id: 'profile', name: 'Deck Diagnostics & Verify' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer text-center border transition-all ${
                activeTab === tab.id
                  ? 'bg-sky-500 text-slate-950 border-transparent shadow-[0_0_15px_rgba(56,189,248,0.25)]'
                  : 'bg-slate-900 border-slate-850 hover:bg-slate-850 text-slate-400 hover:text-white'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>

        {/* Info Modal Backdrop */}
        <AnimatePresence>
          {showInfoModal && (
            <div id="modal-backdrop" className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
              <motion.div
                id="modal-body"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-950 rounded-3xl p-6 md:p-8 max-w-lg w-full border border-slate-800 shadow-2xl relative text-slate-200"
              >
                <button
                  id="modal-close-btn"
                  onClick={() => setShowInfoModal(false)}
                  className="absolute top-5 right-5 p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 cursor-pointer transition-colors text-slate-400 hover:text-white"
                >
                  <X id="modal-close-icon" className="w-5 h-5" />
                </button>

                <h3 id="modal-title" className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2 mb-4">
                  <Sparkles id="modal-sparkle-icon" className="w-5 h-5 text-sky-400" />
                  HTML5 Audio Engine
                </h3>

                <div id="modal-content" className="space-y-4 text-sm text-slate-400 leading-relaxed">
                  <p>
                    This is a **100% client-side synthesized soundboard** powered by the **HTML5 Web Audio API**.
                  </p>
                  <p>
                    Unlike standard soundboards that load heavy static audio MP3/WAV files which are prone to network failure, CORS blockages, and high latencies, this app dynamically schedules raw oscillators, noise-buffer generators, envelope gain sweeps, and resonant bi-quad filters inside your browser tab.
                  </p>
                  <p>
                    This guarantees **instantaneous playback latency**, perfect audio quality, and allows you to customize synthesis parameters such as **Pitch Shifting** and **Tempo Decay** in real-time!
                  </p>
                  <div id="modal-shortcut-box" className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                    <h4 id="shortcut-box-title" className="font-black text-white uppercase tracking-wider text-xs flex items-center gap-1.5 mb-2">
                      <Keyboard id="modal-kbd-icon" className="w-4 h-4 text-sky-400" />
                      Pro Shortcuts:
                    </h4>
                    <ul id="shortcut-box-list" className="space-y-1 text-xs list-disc pl-4 text-slate-400">
                      <li>Press the highlighted key shown in the buttons to trigger sound!</li>
                      <li>Press <kbd className="px-1.5 py-0.5 rounded border border-slate-800 bg-slate-950 font-mono text-[9px]">Space</kbd> or <kbd className="px-1.5 py-0.5 rounded border border-slate-800 bg-slate-950 font-mono text-[9px]">Escape</kbd> to halt all active playbacks.</li>
                    </ul>
                  </div>
                </div>

                <button
                  id="modal-cta-btn"
                  onClick={() => setShowInfoModal(false)}
                  className="w-full mt-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-slate-950 font-black uppercase tracking-wider text-xs cursor-pointer transition-colors shadow-sm"
                >
                  Enter Soundboard
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Multi-Section Display Logic */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="w-full"
          >
            {activeTab === 'soundboard' && (
              <div id="dashboard-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT/SIDEBAR COLUMN: Controls */}
                <section id="sidebar-controls" className="lg:col-span-4 flex flex-col gap-6">
                  {/* Synthesizer Control Sliders */}
                  <VolumeControl
                    volume={volume}
                    onVolumeChange={setVolume}
                    pitchMultiplier={pitchMultiplier}
                    onPitchChange={setPitchMultiplier}
                    durationMultiplier={durationMultiplier}
                    onDurationChange={setDurationMultiplier}
                    keyboardShortcutsEnabled={keyboardShortcutsEnabled}
                    onToggleShortcuts={() => setKeyboardShortcutsEnabled(!keyboardShortcutsEnabled)}
                  />
                </section>

                {/* RIGHT/SOUNDS COLUMN: Filter, Search, and Buttons (span 8) */}
                <section id="main-board" className="lg:col-span-8 flex flex-col gap-6">
                  {/* Filter Hub Toolbar */}
                  <div id="filter-hub" className="bg-slate-900 border border-slate-800 p-4 rounded-3xl shadow-xl flex flex-col md:flex-row gap-4 items-center justify-between">
                    {/* Category tabs */}
                    <div id="category-tabs" className="flex items-center gap-1 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
                      {categories.map((cat) => (
                        <button
                          id={`cat-tab-${cat.id}`}
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer whitespace-nowrap transition-all duration-200 border ${
                            selectedCategory === cat.id
                              ? 'bg-sky-500 text-slate-950 border-transparent shadow-md'
                              : 'bg-slate-950 border-slate-850 hover:bg-slate-900 text-slate-400 hover:text-white'
                          }`}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>

                    {/* Search Sound and Panic Controls */}
                    <div id="search-panic-controls" className="flex items-center gap-3 w-full md:w-auto">
                      <div id="search-input-wrapper" className="relative flex items-center flex-1 md:w-48">
                        <Search id="search-bar-icon" className="w-4 h-4 text-slate-500 absolute left-3" />
                        <input
                          id="search-pads-input"
                          type="text"
                          placeholder="Search sounds..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-850 bg-slate-950 text-slate-200 focus:outline-none focus:ring-1 focus:ring-sky-500"
                        />
                        {searchQuery && (
                          <button
                            id="clear-search-btn"
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2.5 p-0.5 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700 cursor-pointer"
                          >
                            <X id="clear-search-icon" className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      {/* Requirements check: Stop All button */}
                      <motion.button
                        id="stop-all-panic-btn"
                        animate={isPanicTriggered ? { scale: 0.95, backgroundColor: '#ef4444', color: '#ffffff' } : {}}
                        onClick={stopAllSounds}
                        disabled={!isPlayingAny}
                        className={`px-4 py-1.5 rounded-xl font-black uppercase tracking-wider text-xs flex items-center gap-1.5 cursor-pointer shadow-sm border transition-all ${
                          isPlayingAny
                            ? 'bg-red-500 text-white border-transparent hover:bg-red-600 shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                            : 'bg-slate-950 text-slate-600 border-slate-850 cursor-not-allowed opacity-40'
                        }`}
                        title="Press Escape or Spacebar to halt all active sounds"
                      >
                        <Square id="stop-all-icon" className="w-3.5 h-3.5 fill-current" />
                        <span>Stop All {isPlayingAny ? `(${activeInstances.length})` : ''}</span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Sound Pads Grid */}
                  {filteredSounds.length > 0 ? (
                    <div id="soundpads-grid" className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                      <AnimatePresence mode="popLayout">
                        {filteredSounds.map((sound) => {
                          const isPlaying = activeInstances.some((inst) => inst.soundId === sound.id);
                          return (
                            <SoundButton
                              key={sound.id}
                              sound={{
                                ...sound,
                                play: sound.play,
                              }}
                              isPlaying={isPlaying}
                              onPlay={playSound}
                              onStopIndividual={(id) => {
                                const active = activeInstances.find((inst) => inst.soundId === id);
                                if (active) active.stop();
                              }}
                              keyboardShortcutsEnabled={keyboardShortcutsEnabled}
                            />
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <div id="empty-sounds-state" className="flex flex-col items-center justify-center py-16 px-4 bg-slate-900 border border-slate-800 rounded-3xl text-center gap-3">
                      <div id="empty-state-icon" className="p-4 bg-slate-950 rounded-2xl border border-slate-850 text-slate-500">
                        <Search id="empty-search-icon" className="w-8 h-8" />
                      </div>
                      <h3 id="empty-state-title" className="font-black text-white uppercase tracking-tight text-lg">No sounds match your query</h3>
                      <p id="empty-state-desc" className="text-xs text-slate-500 max-w-sm leading-relaxed">
                        We couldn&apos;t find any sound named &quot;{searchQuery}&quot; under the &quot;{selectedCategory}&quot; category. Try refining your filters or search term!
                      </p>
                      <button
                        id="reset-filters-btn"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory('all');
                        }}
                        className="mt-2 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-colors shadow-sm"
                      >
                        Clear All Filters
                      </button>
                    </div>
                  )}
                </section>
              </div>
            )}

            {activeTab === 'sequencer' && (
              <SequencerPanel
                audioContext={audioContextRef.current}
                masterGainNode={masterGainNodeRef.current}
                onSoundTriggered={() => setSoundsTriggeredCount((prev) => prev + 1)}
              />
            )}

            {activeTab === 'synth-lab' && (
              <SynthCustomizer
                audioContext={audioContextRef.current}
                masterGainNode={masterGainNodeRef.current}
                onSoundTriggered={() => setSoundsTriggeredCount((prev) => prev + 1)}
              />
            )}

            {activeTab === 'profile' && (
              <div id="profile-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8">
                  <UserProfilePanel
                    profile={profile}
                    soundsTriggeredCount={soundsTriggeredCount}
                    isAudioEngineReady={isAudioEngineReady}
                    activeNodesCount={activeInstances.length}
                    onResetProfile={handleResetProfile}
                  />
                </div>
                <div className="lg:col-span-4">
                  <DemoLinkSubmit
                    totalSoundsCount={soundEffectsDefinitions.length}
                    hasVolumeSlider={true}
                    hasStopAllButton={true}
                  />
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Info Banner Footer */}
        <footer id="soundboard-footer" className="text-center text-xs text-slate-500 border-t border-slate-800 pt-8 mt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p id="footer-copyright">
            Interactive Soundboard &copy; {new Date().getFullYear()} &bull; Built with HTML5 Web Audio API &amp; React
          </p>
          <div id="footer-actions" className="flex items-center gap-4">
            <span id="footer-audio-tag" className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Real-time High-Quality Synthesis Mode
            </span>
          </div>
        </footer>

      </div>
    </div>
  );
}
