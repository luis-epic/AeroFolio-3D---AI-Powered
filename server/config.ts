import type { Language } from '../src/types/index.ts';

export const AI_MODELS = {
  chat: 'gemini-4-hydrogen',
  chatFallback: 'gemini-3.1-flash-lite',
  tts: 'gemini-3.8-flash-lite-tts',
  ttsFallback: 'gemini-3.8-flash-tts',
} as const;

export const VOICE_CONFIG = {
  maleVoiceName: 'Charon',
  styleByLanguage: {
    es: 'Voz masculina formal, serena, cálida y muy clara, como un presentador profesional explicando con amabilidad a personas curiosas no técnicas. Ritmo pausado, dicción natural de estudio y entonación cercana pero respetuosa.',
    en: 'Formal, calm, warm, and articulate young adult male presenter voice. Measured, welcoming studio pacing with clear, reassuring explanations tailored for curious non-technical listeners.',
    zh: '正式、沉稳、温暖且吐字清晰的年轻男性演讲者声音。语速从容，富有解释感与亲和力，面向非技术背景的好奇听众清晰讲解。',
  } satisfies Record<Language, string>,
  heroDubStyleByLanguage: {
    es: 'Voz masculina serena, cinematográfica y pausada de presentador en una introducción breve de estudio, con pausas naturales entre frases.',
    en: 'Calm, poised, unhurried young male keynote presenter delivering a cinematic 9-second opening introduction on camera. Deliberate studio cadence, warm resonant tone, and brief natural pauses at every comma and sentence boundary.',
    zh: '沉稳、自信、从容不迫的年轻男性主题演讲者声音，正在镜头前进行约九秒的开场致词。节奏舒缓大气，吐字清晰温润，在每个逗号和句号处留出自然的停顿感。',
  } satisfies Record<Language, string>,
} as const;

export const LIMITS = {
  maxPromptLength: 1000,
  maxTtsLength: 900,
  maxHistoryTurns: 6,
  maxHistoryTurnChars: 600,
  rateWindowMs: 60_000,
  maxChatPerMin: 20,
  maxTtsPerMin: 25,
  maxTtsCacheEntries: 24,
} as const;

export const PROJECTS_BRIEF = [
  {
    name: 'Codex Studio',
    summary:
      'Interactive 3D web portfolio combining a navigable virtual studio, holographic video presentation, and a voice-enabled AI guide.',
  },
  {
    name: 'Neural Vision Edge',
    summary:
      'Real-time visual recognition system designed to detect objects smoothly on small, low-power devices without relying on heavy cloud servers.',
  },
  {
    name: 'EcoData Geospatial',
    summary:
      'Interactive global climate dashboard that turns vast streams of live environmental measurements into clear visual maps.',
  },
  {
    name: 'CryptoSentinel DeFi',
    summary:
      'Automated digital contract inspector that reviews blockchain activity to warn about financial security risks early.',
  },
  {
    name: 'Royal Vision Suite',
    summary:
      'Complete clinical and business management platform built for optometry centers to coordinate patients, vision exams, appointments, and inventory securely.',
  },
] as const;

export interface LocalizedServerMessages {
  empty: string;
  error: string;
  rateLimit: string;
  unavailable: string;
}

export const LOCALIZED_MESSAGES: Record<Language, LocalizedServerMessages> = {
  en: {
    empty: 'I am ready to help, though I did not catch a full response. Please try asking again.',
    error: 'I encountered a temporary difficulty answering your question. Please try again in a moment.',
    rateLimit: 'Please wait a brief moment before sending another question.',
    unavailable: 'The voice assistant service is currently unavailable on this server.',
  },
  es: {
    empty: 'Con gusto le ayudo, pero no pude generar una respuesta completa. Por favor, intente nuevamente.',
    error: 'Hubo un inconveniente temporal al preparar la respuesta. Por favor, intente de nuevo en unos instantes.',
    rateLimit: 'Por favor, espere un breve momento antes de realizar otra consulta.',
    unavailable: 'El servicio del asistente no se encuentra disponible en este momento.',
  },
  zh: {
    empty: '我很乐意为您解答，但刚才未能生成完整回复，请您再试一次。',
    error: '生成回答时遇到临时问题，请稍后再试。',
    rateLimit: '请稍等片刻后再继续提问。',
    unavailable: '助手服务当前暂不可用。',
  },
};

export function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'es' || value === 'zh';
}
