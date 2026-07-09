# Cyberdeck Synthesizer Soundboard (V1.0)
> **A high-fidelity, real-time procedural synthesizer soundboard and rhythm sequencer built for modern web browsers.**

Cyberdeck V1.0 is a zero-latency interactive synthesized audio workstation that runs completely client-side. Rather than downloading heavy, pre-recorded audio samples, it employs the native **Web Audio API** to procedurally synthesize complex waveforms, arcade sound effects, resonant chords, and percussive signals on the fly. 

Designed with an immersive retro-futuristic dark neon dashboard, Cyberdeck provides live frequency sculpting, custom LFO rate controls, dynamic keyboard mapping, an 8-step multi-track drum/synth sequencer, and dynamic onboarding with persistence.

---

## 🚀 Key Features

### 1. Sonic Sampleboard (Live Synthesizer Matrix)
* **Zero-latency Playback**: Real-time synthesized waveforms bypass traditional network-based audio asset latency.
* **Filter Hub & Search**: Category sorting (Retro Arcade, Melodic Chords, Percussion, Ambient Waves) and text-search indexing to find and trigger sounds rapidly.
* **Synth Master Controls**: Direct adjustments for Master Volume, Pitch Shifting (0.1x to 3.0x), and Sound Duration/Decay scale.
* **Physical Key Binding**: Integrated visual keyboard shortcut helper which maps QWERTY rows directly to triggers for real-time instrument-like playing.

### 2. Multi-Track Rhythm Sequencer
* **Step-Time Programming**: Fully customizable 8-step multi-instrument grid matrix.
* **Velocity & Tempo**: Adjustable global BPM controller with precise clock intervals using requestAnimationFrame and high-accuracy Web Audio scheduling.
* **Instant Audio Integration**: Program complex polyphonic patterns with retro synthesized kicks, hi-hats, and synth-plucks directly integrated into the master audio chain.

### 3. Custom Signal Lab (Synthesizer Customizer)
* **Custom Synthesis Engine**: Interactive ADSR (Attack, Decay, Sustain, Release) envelope controller.
* **Modulation Routing**: Waveform oscillator selection (Sine, Square, Triangle, Sawtooth) coupled with an adjustable Low Frequency Oscillator (LFO) for deep vibrato or tremolo.
* **Resonant Filter Rack**: Integrated Lowpass/Highpass filter with configurable Cutoff Frequency and Q-Factor.
* **Spatial Delay Module**: Real-time feedback loop delay unit with timing adjustments to simulate stereo echoes.

### 4. Dynamic Theme Sync & Personalized Sessions
* **Web-Storage Onboarding**: Smart local-cache profile detection that saves and recalibrates your interface based on name, custom synthesizer role, and favorite wave configurations.
* **UI Themes**: Instant styling sync matching 4 custom neon color templates (Cyan Neon, Emerald Wave, Hot Violet, Solar Amber).

---

## 🛠️ Technology Stack & Architecture

| Technology | Purpose | Key Features Utilized |
| :--- | :--- | :--- |
| **React (v18+)** | Component Hierarchy | Functional architecture, custom hooks, and dynamic context state propagation. |
| **Vite** | Build Tooling | Lightning-fast static asset compilation, TypeScript compilation, and optimized bundles. |
| **Web Audio API** | Audio Engine | `OscillatorNode`, `GainNode`, `BiquadFilterNode`, `DelayNode`, and real-time audio node routing graphs. |
| **Tailwind CSS** | Styling | Custom dark-slate theme, flexible mobile-to-desktop grid systems, neon shadow borders, and micro-interactions. |
| **Motion** | Orchestration | High-performance canvas overlays, onboarding fade-ins, and step-active visual state indicators. |
| **Lucide React** | Visual Asset Kit | High-contrast, clean vector icons mapping to physical inputs. |
| **TypeScript** | Type-Safety | Strict type declarations, enum enforcement for oscillators, and component contract safety. |

---

## ⚙️ Audio Pipeline Architecture

Every sound triggered in the Cyberdeck flows through a custom procedural audio graph before reaching the destination output. This guarantees clean polyphony without clipping.

```
 [Oscillator Node] ────► [LFO Modulation]
         │
         ▼
  [Biquad Filter] (Lowpass/Highpass with Q)
         │
         ▼
    [ADSR Gain] (Envelope Sculpting)
         │
         ▼
   [Delay Node] ◄────► [Feedback Gain Node]
         │
         ▼
  [Master Volume]
         │
         ▼
[System Destination]
```

---

## ⚡ Development & Launch Instructions

To spin up the application locally:

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build & Production Compilation
```bash
npm run build
```
This compiles the static files inside the `/dist` directory, optimized for high-performance deployment.
