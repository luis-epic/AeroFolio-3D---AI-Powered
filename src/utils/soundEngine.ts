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
// 1. UI PROCEDURAL SFX
// ==========================================

export const playHoverSound = (): void => {
  const ctx = getContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  // High pitch sci-fi blip
  osc.type = 'sine';
  osc.frequency.setValueAtTime(800, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.05);

  gain.gain.setValueAtTime(0.02, ctx.currentTime); // Very quiet
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 0.05);
};

export const playClickSound = (): void => {
  const ctx = getContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  // Mechanical/Digital click
  osc.type = 'square';
  osc.frequency.setValueAtTime(200, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.1);

  gain.gain.setValueAtTime(0.05, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 0.1);
};

export const playTypeSound = (): void => {
  const ctx = getContext();
  if (!ctx) return;

  // Key switch sound (filtered noise)
  const bufferSize = ctx.sampleRate * 0.05; // 50ms
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 800;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.015, ctx.currentTime); // Subtle
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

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