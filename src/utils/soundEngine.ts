// A lightweight procedural sound engine using Web Audio API
// Generates Sci-Fi UI sounds and immersive ambient space audio without requiring external assets

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

let audioCtx: AudioContext | null = null;

const getContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  // Browser Autoplay Policy: Resume context if suspended
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
};

// ==========================================
// 1. UI & 3D SPATIAL PROCEDURAL SFX
// ==========================================

let lastHoverAt = 0;
let hoverNoteStep = 0;

// Soft pentatonic frequencies (C5, D5, E5, G5, A5) for gentle organic gallery sweeps
const MUSEUM_HOVER_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0] as const;

export type SceneSoundVariant = 'art' | 'book' | 'device';

/**
 * Refined tactile hover acoustics for 3D scene objects (paintings, books, and stations).
 * Debounced so rapid cursor sweeps across adjacent 3D meshes never stack harshly.
 */
export const playSceneHoverSound = (variant: SceneSoundVariant = 'device'): void => {
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (nowMs - lastHoverAt < 65) return;
  lastHoverAt = nowMs;

  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (variant === 'book') {
    // Soft vellum/paper brush whisper + subtle warm wood resonance
    const len = Math.floor(ctx.sampleRate * 0.075);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.07);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.016, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.075);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    return;
  }

  if (variant === 'art') {
    // Warm museum crystal/marimba touch with subtle pentatonic progression
    const baseFreq = MUSEUM_HOVER_NOTES[hoverNoteStep % MUSEUM_HOVER_NOTES.length];
    hoverNoteStep += 1;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.connect(ctx.destination);

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.008, now + 0.11);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(baseFreq * 1.5, now);

    gain.gain.setValueAtTime(0.0006, now);
    gain.gain.linearRampToValueAtTime(0.02, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.13);

    overtoneGain.gain.setValueAtTime(0.0003, now);
    overtoneGain.gain.linearRampToValueAtTime(0.005, now + 0.008);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0003, now + 0.07);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(filter);
    overtoneGain.connect(filter);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 0.14);
    overtone.stop(now + 0.08);
    return;
  }

  // 'device': Precision damped glass-and-metal harmonic touch for 3D stations
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1600, now);
  filter.connect(ctx.destination);

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.exponentialRampToValueAtTime(554.37, now + 0.065);

  gain.gain.setValueAtTime(0.0006, now);
  gain.gain.linearRampToValueAtTime(0.017, now + 0.009);
  gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.085);

  osc.connect(gain);
  gain.connect(filter);
  osc.start(now);
  osc.stop(now + 0.09);
};

export const playHoverSound = (): void => {
  playSceneHoverSound('device');
};

export const playClickSound = (): void => {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Layer 1: Warm damped wooden/magnetic detent tap (no harsh square wave)
  const tapFilter = ctx.createBiquadFilter();
  tapFilter.type = 'lowpass';
  tapFilter.frequency.setValueAtTime(850, now);
  tapFilter.connect(ctx.destination);

  const tapOsc = ctx.createOscillator();
  const tapGain = ctx.createGain();
  tapOsc.type = 'triangle';
  tapOsc.frequency.setValueAtTime(280, now);
  tapOsc.frequency.exponentialRampToValueAtTime(105, now + 0.055);

  tapGain.gain.setValueAtTime(0.001, now);
  tapGain.gain.linearRampToValueAtTime(0.042, now + 0.004);
  tapGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.065);

  tapOsc.connect(tapGain);
  tapGain.connect(tapFilter);
  tapOsc.start(now);
  tapOsc.stop(now + 0.07);

  // Layer 2: Soft crystalline confirmation harmonic
  const chimeOsc = ctx.createOscillator();
  const chimeGain = ctx.createGain();
  chimeOsc.type = 'sine';
  chimeOsc.frequency.setValueAtTime(659.25, now + 0.006);

  chimeGain.gain.setValueAtTime(0.0004, now + 0.006);
  chimeGain.gain.linearRampToValueAtTime(0.014, now + 0.014);
  chimeGain.gain.exponentialRampToValueAtTime(0.0004, now + 0.115);

  chimeOsc.connect(chimeGain);
  chimeGain.connect(ctx.destination);
  chimeOsc.start(now + 0.006);
  chimeOsc.stop(now + 0.12);
};

export const playTypeSound = (): void => {
  const ctx = getContext();
  if (!ctx) return;

  // Soft muted mechanical key switch
  const bufferSize = Math.floor(ctx.sampleRate * 0.04);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 720;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.012, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0006, ctx.currentTime + 0.03);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  noise.start();
};

export const playBookOpenSound = (): void => {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Soft leather/cover resonant thump
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(165, now);
  osc.frequency.exponentialRampToValueAtTime(68, now + 0.14);
  oscGain.gain.setValueAtTime(0.055, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.16);

  // Airy paper rustle sweep
  const len = Math.floor(ctx.sampleRate * 0.18);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const env = Math.sin((i / len) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1200, now);
  filter.frequency.exponentialRampToValueAtTime(2600, now + 0.18);
  filter.Q.value = 1.4;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.032, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
};

export const playPageTurnSound = (): void => {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.13);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const env = Math.sin(t * Math.PI) * (1 - t * 0.35);
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1800, now);
  filter.frequency.exponentialRampToValueAtTime(3200, now + 0.12);
  filter.Q.value = 1.8;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.026, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
};

// ==========================================
// 2. AMBIENT BACKGROUND AUDIO (DISABLED BY USER PREFERENCE)
// ==========================================
// Background ambient drone has been disabled so only intentional video audio (at 30%)
// and subtle UI interaction SFX play. Exports remain safe no-ops for callers.

interface AmbientEngineState {
  isPlaying: boolean;
  isMuted: boolean;
}

const ambientState: AmbientEngineState = {
  isPlaying: false,
  isMuted: true,
};

type AmbientSubscriber = (state: { isPlaying: boolean; isMuted: boolean }) => void;

export const subscribeAmbientState = (cb: AmbientSubscriber): (() => void) => {
  cb({ isPlaying: false, isMuted: true });
  return () => undefined;
};

export const isAmbientPlaying = (): boolean => ambientState.isPlaying;
export const isAmbientMuted = (): boolean => ambientState.isMuted;

export const startAmbientAudio = (_fadeInDuration = 2.5): void => {
  // Disabled intentionally
};

export const stopAmbientAudio = (_fadeOutDuration = 1.5): void => {
  ambientState.isPlaying = false;
};

export const duckAmbient = (_duckRatio = 0.25, _duration = 0.6): void => {
  // Disabled intentionally
};

export const unduckAmbient = (_duration = 1.0): void => {
  // Disabled intentionally
};

export const toggleAmbientAudio = (): boolean => {
  return false;
};

export const setAmbientMuted = (_muted: boolean, _fadeDuration = 1.2): void => {
  ambientState.isMuted = true;
  ambientState.isPlaying = false;
};

export const initAutoAmbientTrigger = (): (() => void) => {
  return () => undefined;
};

// ==========================================
// 3. NEURAL TTS SPEECH PLAYBACK (WEB AUDIO)
// ==========================================
// Using the shared unlocked AudioContext + GainNode guarantees:
// (1) Delayed async /api/tts playback never fails with mobile autoplay NotAllowedError
//     once unlockSpeechAudio() is called inside the user's tap/submit gesture.
// (2) Exact 10% gain volume is honored on iOS Safari (where HTMLAudioElement.volume is read-only).

let activeSpeechSource: AudioBufferSourceNode | null = null;
let activeSpeechAudioEl: HTMLAudioElement | null = null;
let activeSpeechObjectUrl: string | null = null;

export const unlockSpeechAudio = (): void => {
  const ctx = getContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => undefined);
  }
};

export const stopSpeechPlayback = (): void => {
  if (activeSpeechSource) {
    try {
      activeSpeechSource.onended = null;
      activeSpeechSource.stop();
      activeSpeechSource.disconnect();
    } catch {
      // Source may already have ended
    }
    activeSpeechSource = null;
  }
  if (activeSpeechAudioEl) {
    activeSpeechAudioEl.onplay = null;
    activeSpeechAudioEl.onended = null;
    activeSpeechAudioEl.onerror = null;
    activeSpeechAudioEl.pause();
    activeSpeechAudioEl.src = '';
    activeSpeechAudioEl = null;
  }
  if (activeSpeechObjectUrl) {
    URL.revokeObjectURL(activeSpeechObjectUrl);
    activeSpeechObjectUrl = null;
  }
};

export interface SpeechPlaybackCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  signal?: AbortSignal;
}

export const playSpeechBlob = async (
  blob: Blob,
  volume: number,
  callbacks: SpeechPlaybackCallbacks = {}
): Promise<void> => {
  stopSpeechPlayback();
  if (callbacks.signal?.aborted) return;

  const ctx = getContext();
  if (ctx) {
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const arrayBuffer = await blob.arrayBuffer();
      if (callbacks.signal?.aborted) return;

      const audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
      if (callbacks.signal?.aborted) return;

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), ctx.currentTime);

      source.connect(gainNode);
      gainNode.connect(ctx.destination);
      activeSpeechSource = source;

      source.onended = () => {
        if (activeSpeechSource === source) {
          activeSpeechSource = null;
        }
        try {
          gainNode.disconnect();
        } catch {
          // Ignore already disconnected node
        }
        callbacks.onEnd?.();
      };

      callbacks.onStart?.();
      source.start(0);
      return;
    } catch {
      // Fall through to HTMLAudioElement if decodeAudioData fails
    }
  }

  if (callbacks.signal?.aborted) return;

  const objectUrl = URL.createObjectURL(blob);
  activeSpeechObjectUrl = objectUrl;
  const audio = new Audio(objectUrl);
  audio.volume = Math.max(0, Math.min(1, volume));
  activeSpeechAudioEl = audio;

  audio.onplay = () => {
    callbacks.onStart?.();
  };
  audio.onended = () => {
    stopSpeechPlayback();
    callbacks.onEnd?.();
  };
  audio.onerror = () => {
    stopSpeechPlayback();
    callbacks.onEnd?.();
  };

  await audio.play();
};