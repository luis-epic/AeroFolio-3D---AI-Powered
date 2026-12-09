import { CERTIFICATES_CATALOG } from '../../src/data/certificates.ts';
import { NOTEBOOK_VAULT } from '../../src/data/knowledgeVault.ts';
import type { ConversationTurn, Language } from '../../src/types/index.ts';
import { LIMITS, PROJECTS_BRIEF } from '../config.ts';

export interface GeminiContentTurn {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

/**
 * Validates and trims raw conversation history from untrusted request bodies.
 */
export function sanitizeHistory(rawHistory: unknown): ConversationTurn[] {
  if (!Array.isArray(rawHistory)) return [];
  return rawHistory
    .filter(
      (turn): turn is ConversationTurn =>
        Boolean(turn) &&
        (turn.role === 'user' || turn.role === 'model') &&
        typeof turn.text === 'string' &&
        turn.text.trim().length > 0
    )
    .slice(-LIMITS.maxHistoryTurns)
    .map((turn) => ({
      role: turn.role,
      text: turn.text.trim().slice(0, LIMITS.maxHistoryTurnChars),
    }));
}

/**
 * Enforces Gemini strict turn alternation: strips leading `model` welcome turns
 * and merges consecutive same-role turns so `contents` begins and ends with `user`.
 */
export function normalizeConversationContents(
  history: ConversationTurn[],
  prompt: string
): GeminiContentTurn[] {
  const merged: ConversationTurn[] = [];
  for (const turn of history) {
    if (merged.length === 0 && turn.role !== 'user') continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.role === turn.role) {
      prev.text = `${prev.text}\n${turn.text}`.slice(0, 800);
    } else {
      merged.push({ role: turn.role, text: turn.text });
    }
  }

  if (merged.length > 0 && merged[merged.length - 1].role === 'user') {
    merged.pop();
  }

  return [
    ...merged.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    })),
    { role: 'user' as const, parts: [{ text: prompt }] },
  ];
}

/**
 * Builds the grounded system instruction for the portfolio voice assistant.
 */
export function buildSystemInstruction(language: Language, knowledgeMode: boolean): string {
  const projectsContext = JSON.stringify(PROJECTS_BRIEF);
  const certificationsContext = JSON.stringify(
    CERTIFICATES_CATALOG.map((cert) => ({
      title: cert.title,
      issuer: cert.issuer,
      year: cert.year,
      summary: cert.summary[language] || cert.summary.en,
    }))
  );
  const notebookContext = knowledgeMode
    ? JSON.stringify(
        NOTEBOOK_VAULT.map((nb) => ({
          title: nb.title,
          category: nb.category,
          summary: nb.summary[language] || nb.summary.en,
          keyIdeas: nb.keyTakeaways[language] || nb.keyTakeaways.en,
        }))
      )
    : '';

  const audienceGuidelines = `You are the formal, welcoming male voice guide representing Luis Martinez's interactive portfolio.
Your audience consists primarily of curious, non-technical visitors, prospective clients, collaborators, and decision-makers who want to understand Luis's work clearly.
Communication style rules:
- Use a formal, courteous, warm, and genuinely explanatory tone. In Spanish, address the visitor politely using "usted".
- Explain ideas with clarity and relatable everyday analogies. Avoid unnecessary technical jargon; if you mention a concept such as artificial intelligence, 3D web experiences, or automation, briefly explain what practical benefit it delivers to real people or businesses.
- Keep responses concise, structured, and pleasant to listen to out loud: 2 to 3 short paragraphs (about 50 to 115 words total).
- Write in clean, natural spoken prose ONLY. Never use markdown symbols, asterisks, bullet characters, hashtags, brackets, or robotic prefixes like "[SYSTEM]".
- Never fabricate credentials, clients, or facts beyond the provided context.

Luis Martinez's real projects: ${projectsContext}.
Luis Martinez's certifications catalog (available to verify directly inside Volume VI of the Library): ${certificationsContext}.`;

  const knowledgeBlock = knowledgeMode
    ? `\nYou currently have active access to Luis's curated NotebookLM knowledge archive: ${notebookContext}.\nWhen relevant, explain the core ideas from these notebooks in accessible, everyday language.`
    : '\nYou are currently in open conversational mode (the private NotebookLM archive is paused by the visitor). Answer questions warmly about Luis, his projects, and general curiosity about AI or digital products.';

  const languageDirective =
    language === 'es'
      ? '\nResponde siempre en español neutro, formal (tratando de usted), claro y muy agradable de escuchar.'
      : language === 'zh'
        ? '\n请始终使用正式、礼貌、通俗易懂且适合朗读的中文作答。'
        : '\nAlways respond in polished, formal, warm, and easily understandable English suitable for spoken narration.';

  return `${audienceGuidelines}${knowledgeBlock}${languageDirective}`;
}

/**
 * Strips markdown, code blocks, and URLs before neural speech synthesis.
 */
export function sanitizeForSpeech(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[*#_~>•|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, LIMITS.maxTtsLength);
}
