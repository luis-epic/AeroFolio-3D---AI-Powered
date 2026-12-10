import type { Language } from '../types';

export interface HeroDialogueCue {
  id: string;
  start: number;
  end: number;
  text: Record<Language, string>;
}

/** Exact timestamp (seconds) where spoken dialogue begins after the hologram materialization whoosh. */
export const HERO_SPEECH_START_SEC = 0.82;

/** Target duration (seconds) of the spoken presentation window (0.82s → 9.67s inside the 10.00s video). */
export const HERO_SPEECH_TARGET_DURATION_SEC = 8.85;

/**
 * Timed dialogue cues matching the exact 10-second spoken presentation in `public/hero/hero.mp4`.
 * Spanish preserves the verbatim native audio; English and Mandarin Chinese (简体中文 · 普通话)
 * use natural, expressive keynote phrasing calibrated to match the speaker's full 8.85s cadence.
 */
export const HERO_DIALOGUE_CUES: HeroDialogueCue[] = [
  {
    id: 'intro-name',
    start: 0.78,
    end: 2.95,
    text: {
      es: 'Hola, soy el ingeniero Luis Martínez.',
      en: 'Hello, my name is Luis Martínez, and I’m an engineer.',
      zh: '大家好，我是工程师路易斯·马丁内斯。',
    },
  },
  {
    id: 'welcome',
    start: 2.95,
    end: 4.75,
    text: {
      es: 'Bienvenidos a esta presentación,',
      en: 'Welcome to this interactive presentation,',
      zh: '非常欢迎来到这场互动展示，',
    },
  },
  {
    id: 'innovation',
    start: 4.75,
    end: 6.85,
    text: {
      es: 'donde la innovación y la tecnología se unen,',
      en: 'where innovation and modern technology come together,',
      zh: '在这里，前沿创新与现代科技完美融合，',
    },
  },
  {
    id: 'future-3d',
    start: 6.85,
    end: 9.95,
    text: {
      es: 'creando el futuro en tres dimensiones.',
      en: 'creating the future right before you, in three dimensions.',
      zh: '在立体三维空间中，为你构筑未来。',
    },
  },
];

/** Complete continuous script used for neural male voice dubbing in English and Mandarin Chinese. */
export const HERO_DIALOGUE_SCRIPT: Record<Language, string> = {
  es: 'Hola, soy el ingeniero Luis Martínez. Bienvenidos a esta presentación, donde la innovación y la tecnología se unen, creando el futuro en tres dimensiones.',
  en: 'Hello, my name is Luis Martinez, and I am an engineer. Welcome to this interactive presentation, where innovation and modern technology come together, creating the future right before you, in three dimensions.',
  zh: '大家好，我是工程师路易斯·马丁内斯。非常欢迎来到这场互动展示，在这里，前沿创新与现代科技完美融合，在立体三维空间中，为你构筑未来。',
};

export function getActiveHeroCue(currentTime: number, language: Language): string | null {
  for (const cue of HERO_DIALOGUE_CUES) {
    if (currentTime >= cue.start && currentTime < cue.end) {
      return cue.text[language] || cue.text.en;
    }
  }
  return null;
}
