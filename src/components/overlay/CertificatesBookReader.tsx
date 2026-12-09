import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  ExternalLink,
  Loader2,
  MessageSquare,
  Search,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  CERTIFICATE_CATEGORY_LABELS,
  CERTIFICATES_BOOK_ID,
  CERTIFICATES_CATALOG,
  CERTIFICATIONS_VOLUME_META,
  type CertificateCategory,
} from '../../data/certificates';
import { NOTEBOOK_VAULT } from '../../data/knowledgeVault';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  duckAmbient,
  playClickSound,
  playHoverSound,
  playPageTurnSound,
  playSpeechBlob,
  stopSpeechPlayback,
  unduckAmbient,
  unlockSpeechAudio,
} from '../../utils/soundEngine';

const BOOK_VOICE_VOLUME = 0.1;

interface CertificatesBookReaderProps {
  onSelectBook: (bookId: string) => void;
  onClose: () => void;
  onAskAI?: (prompt: string) => void;
}

const CATEGORIES: Array<'all' | CertificateCategory> = [
  'all',
  'ai',
  'cloud',
  'fullstack',
  'architecture',
];

const CredentialCrest: React.FC<{ code: string; accent: string }> = ({ code, accent }) => (
  <div
    aria-hidden="true"
    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-[#0a101d]"
  >
    <svg viewBox="0 0 44 44" className="h-9 w-9" fill="none">
      <rect
        x="4"
        y="4"
        width="36"
        height="36"
        rx="6"
        stroke={accent}
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <rect
        x="8"
        y="8"
        width="28"
        height="28"
        rx="3"
        stroke={accent}
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      <text
        x="22"
        y="25.5"
        textAnchor="middle"
        fill={accent}
        fontSize="12"
        fontWeight="700"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {code}
      </text>
    </svg>
  </div>
);

export const CertificatesBookReader: React.FC<CertificatesBookReaderProps> = ({
  onSelectBook,
  onClose,
  onAskAI,
}) => {
  const { language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<'all' | CertificateCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingVoice, setIsLoadingVoice] = useState(false);
  const ttsAbortRef = useRef<AbortController | null>(null);

  const stopNarration = useCallback(() => {
    ttsAbortRef.current?.abort();
    ttsAbortRef.current = null;
    stopSpeechPlayback();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsLoadingVoice(false);
    setIsSpeaking(false);
    unduckAmbient(0.6);
  }, []);

  useEffect(() => {
    return () => {
      stopNarration();
    };
  }, [stopNarration]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        playClickSound();
        stopNarration();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose, stopNarration]);

  const labels = useMemo(() => {
    if (language === 'es') {
      return {
        volume: 'Volumen',
        shortName: 'Certificaciones',
        searchPlaceholder: 'Buscar por título, institución o habilidad...',
        verify: 'Verificar credencial',
        credentialPrefix: 'ID',
        listen: 'Escuchar resumen',
        stopListen: 'Detener voz',
        loadingVoice: 'Preparando voz...',
        askAi: 'Consultar a la IA',
        close: 'Cerrar códice',
        totalCount: (shown: number, total: number) =>
          shown === total ? `${total} credenciales` : `${shown} de ${total} credenciales`,
        emptyState: 'No hay certificaciones que coincidan con ese filtro.',
        resetFilters: 'Mostrar todas',
        askAiPrompt:
          'Cuéntame sobre las certificaciones técnicas de Luis Martínez y cómo respaldan su experiencia en inteligencia artificial, arquitectura y desarrollo web.',
      };
    }
    if (language === 'zh') {
      return {
        volume: '卷',
        shortName: '专业认证',
        searchPlaceholder: '按名称、颁发机构或技能搜索...',
        verify: '官方核验链接',
        credentialPrefix: '编号',
        listen: '朗读概览',
        stopListen: '停止朗读',
        loadingVoice: '正在生成语音...',
        askAi: '向助手提问',
        close: '合上典藏',
        totalCount: (shown: number, total: number) =>
          shown === total ? `共 ${total} 项认证` : `显示 ${shown} / ${total} 项`,
        emptyState: '没有符合当前筛选条件的认证记录。',
        resetFilters: '显示全部',
        askAiPrompt:
          '请介绍一下 Luis Martinez 所获得的专业技术认证，以及它们如何支撑他在人工智能、系统架构和全栈开发方面的能力。',
      };
    }
    return {
      volume: 'Volume',
      shortName: 'Certifications',
      searchPlaceholder: 'Filter by title, issuer, or skill...',
      verify: 'Verify credential',
      credentialPrefix: 'ID',
      listen: 'Listen to overview',
      stopListen: 'Stop narration',
      loadingVoice: 'Preparing voice...',
      askAi: 'Ask AI assistant',
      close: 'Close codex',
      totalCount: (shown: number, total: number) =>
        shown === total ? `${total} credentials` : `${shown} of ${total} credentials`,
      emptyState: 'No certifications match that filter.',
      resetFilters: 'Show all',
      askAiPrompt:
        'Tell me about Luis Martinez’s technical certifications and how they support his experience across AI, architecture, and full-stack engineering.',
    };
  }, [language]);

  const filteredCertificates = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return CERTIFICATES_CATALOG.filter((cert) => {
      if (selectedCategory !== 'all' && cert.category !== selectedCategory) return false;
      if (!query) return true;
      const summary = (cert.summary[language] || cert.summary.en).toLowerCase();
      return (
        cert.title.toLowerCase().includes(query) ||
        cert.issuer.toLowerCase().includes(query) ||
        cert.credentialId.toLowerCase().includes(query) ||
        cert.year.includes(query) ||
        summary.includes(query) ||
        cert.skills.some((s) => s.toLowerCase().includes(query))
      );
    });
  }, [language, searchQuery, selectedCategory]);

  const narrationText = useMemo(() => {
    const title = CERTIFICATIONS_VOLUME_META.title[language] || CERTIFICATIONS_VOLUME_META.title.en;
    const subtitle =
      CERTIFICATIONS_VOLUME_META.subtitle[language] || CERTIFICATIONS_VOLUME_META.subtitle.en;
    const list = filteredCertificates
      .slice(0, 4)
      .map((c) => `${c.title}, ${c.issuer}, ${c.year}`)
      .join('. ');
    return `${title}. ${subtitle} ${list}.`;
  }, [filteredCertificates, language]);

  const handleToggleNarration = useCallback(async () => {
    playClickSound();
    unlockSpeechAudio();
    if (isSpeaking || isLoadingVoice) {
      stopNarration();
      return;
    }

    setIsLoadingVoice(true);
    const controller = new AbortController();
    ttsAbortRef.current = controller;

    try {
      const { synthesizeAssistantSpeech } = await import('../../services/geminiService');
      const wavBlob = await synthesizeAssistantSpeech(narrationText, language, controller.signal);
      if (controller.signal.aborted) return;

      await playSpeechBlob(wavBlob, BOOK_VOICE_VOLUME, {
        signal: controller.signal,
        onStart: () => {
          setIsLoadingVoice(false);
          setIsSpeaking(true);
          duckAmbient(0.25, 0.5);
        },
        onEnd: () => {
          setIsSpeaking(false);
          unduckAmbient(0.6);
        },
      });
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setIsLoadingVoice(false);
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        const utter = new SpeechSynthesisUtterance(narrationText);
        utter.lang = language === 'es' ? 'es-ES' : language === 'zh' ? 'zh-CN' : 'en-US';
        utter.volume = BOOK_VOICE_VOLUME;
        utter.onstart = () => setIsSpeaking(true);
        utter.onend = () => setIsSpeaking(false);
        utter.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utter);
      }
    }
  }, [isLoadingVoice, isSpeaking, language, narrationText, stopNarration]);

  const bookTitle = CERTIFICATIONS_VOLUME_META.title[language] || CERTIFICATIONS_VOLUME_META.title.en;
  const bookSubtitle =
    CERTIFICATIONS_VOLUME_META.subtitle[language] || CERTIFICATIONS_VOLUME_META.subtitle.en;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={bookTitle}
      className="pointer-events-auto fixed inset-0 z-30 flex flex-col items-center justify-center bg-[#02050d]/84 px-3 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] md:px-8 md:py-10"
    >
      <div className="relative flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#e5b96f]/25 bg-[#080d18] shadow-[0_24px_80px_rgba(0,0,0,0.88)]">
        {/* Top utility bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 md:px-6">
          <div className="flex min-w-0 items-center gap-2 text-xs text-slate-400">
            <Award aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#e5b96f]" />
            <span className="font-semibold text-[#e5b96f] whitespace-nowrap">
              {labels.volume} {CERTIFICATIONS_VOLUME_META.volumeNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate text-slate-200">{labels.shortName}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden tabular-nums sm:inline">
              {labels.totalCount(filteredCertificates.length, CERTIFICATES_CATALOG.length)}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleToggleNarration}
              onMouseEnter={playHoverSound}
              className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b96f] ${
                isSpeaking
                  ? 'border-[#e5b96f]/55 bg-[#e5b96f]/16 text-[#f5d59b]'
                  : 'border-white/12 bg-white/[0.04] text-slate-200 hover:border-white/25 hover:bg-white/[0.08]'
              }`}
            >
              {isLoadingVoice ? (
                <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
              ) : isSpeaking ? (
                <Square aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Volume2 aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {isLoadingVoice
                  ? labels.loadingVoice
                  : isSpeaking
                    ? labels.stopListen
                    : labels.listen}
              </span>
            </button>

            {onAskAI && (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  stopNarration();
                  onAskAI(labels.askAiPrompt);
                }}
                onMouseEnter={playHoverSound}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-medium text-slate-200 whitespace-nowrap transition-colors duration-150 hover:border-cyan-400/45 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <MessageSquare aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                <span className="hidden md:inline">{labels.askAi}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                playClickSound();
                stopNarration();
                onClose();
              }}
              onMouseEnter={playHoverSound}
              aria-label={labels.close}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-200 transition-colors duration-150 hover:border-rose-400/50 hover:bg-rose-500/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Codex Header + Filter & Search Toolbar */}
        <div className="shrink-0 border-b border-white/10 bg-[#0b1220] px-4 py-4 md:px-8 md:py-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold tracking-tight text-white [text-wrap:balance] md:text-2xl">
                {bookTitle}
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                {bookSubtitle}
              </p>
            </div>

            <div className="relative w-full md:w-64">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchPlaceholder}
                aria-label={labels.searchPlaceholder}
                className="h-10 w-full rounded-lg border border-white/12 bg-[#060a14] pr-3 pl-9 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-[#e5b96f]/60 focus:outline-none focus:ring-2 focus:ring-[#e5b96f]/35 md:h-9 md:text-xs"
              />
            </div>
          </div>

          <div className="no-scrollbar -mx-4 mt-3.5 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setSelectedCategory(cat);
                  }}
                  onMouseEnter={playHoverSound}
                  className={`h-9 shrink-0 rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b96f] md:h-8 ${
                    active
                      ? 'bg-[#e5b96f]/18 text-[#f5d59b]'
                      : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                  }`}
                >
                  {CERTIFICATE_CATEGORY_LABELS[cat][language]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Editorial Credentials Registry */}
        <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto bg-[#0d1526] px-4 py-2 md:px-8 md:py-4">
          {filteredCertificates.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <p className="text-sm text-slate-400">{labels.emptyState}</p>
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] px-4 text-xs font-medium text-slate-200 transition-colors hover:border-[#e5b96f]/50 hover:text-white"
              >
                {labels.resetFilters}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {filteredCertificates.map((cert, index) => {
                const summaryText = cert.summary[language] || cert.summary.en;
                const categoryText = CERTIFICATE_CATEGORY_LABELS[cert.category][language];

                return (
                  <article
                    key={cert.id}
                    onMouseEnter={playHoverSound}
                    className="py-5 first:pt-3 last:pb-5"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-6">
                      <div className="flex min-w-0 flex-1 items-start gap-4">
                        <CredentialCrest code={cert.issuerCode} accent={cert.accentColor} />

                        <div className="min-w-0 flex-1 space-y-2">
                          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                            <span
                              className="font-mono text-[11px] font-semibold tabular-nums"
                              style={{ color: cert.accentColor }}
                            >
                              0{index + 1}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-slate-200">{cert.issuer}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{cert.year}</span>
                            <span aria-hidden="true">·</span>
                            <span>{categoryText}</span>
                          </p>

                          <h3 className="font-display text-base font-bold leading-snug tracking-tight text-white md:text-lg">
                            {cert.title}
                          </h3>

                          <p className="text-sm leading-relaxed text-slate-300">{summaryText}</p>

                          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 font-mono text-xs text-slate-500">
                            <span className="text-slate-400 tabular-nums">
                              {labels.credentialPrefix}: {cert.credentialId}
                            </span>
                            {cert.skills.map((skill) => (
                              <React.Fragment key={skill}>
                                <span aria-hidden="true">·</span>
                                <span>{skill}</span>
                              </React.Fragment>
                            ))}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 md:pt-1">
                        <a
                          href={cert.verifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={playClickSound}
                          onMouseEnter={playHoverSound}
                          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#e5b96f]/35 bg-[#e5b96f]/12 px-4 text-xs font-semibold text-[#f5d59b] whitespace-nowrap transition-colors duration-150 hover:border-[#e5b96f] hover:bg-[#e5b96f] hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b96f] md:h-10 md:w-auto"
                        >
                          <span>{labels.verify}</span>
                          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Volume Switcher (Volumes I–V + VI Certifications) */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-[#070b14] px-4 py-3 md:px-6">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
            {NOTEBOOK_VAULT.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  playPageTurnSound();
                  stopNarration();
                  onSelectBook(entry.id);
                }}
                onMouseEnter={playHoverSound}
                title={entry.title}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-slate-400 whitespace-nowrap transition-colors duration-150 hover:bg-white/[0.06] hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <span>{entry.volumeNumber}</span>
                <span className="hidden lg:inline">{entry.shortTitle}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                playClickSound();
                onSelectBook(CERTIFICATES_BOOK_ID);
              }}
              title={bookTitle}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-[#e5b96f]/18 px-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b96f]"
            >
              <span className="text-[#e5b96f]">{CERTIFICATIONS_VOLUME_META.volumeNumber}</span>
              <span className="hidden lg:inline">{labels.shortName}</span>
            </button>
          </div>

          <span className="hidden shrink-0 font-mono text-[11px] tabular-nums text-slate-500 sm:inline">
            {CERTIFICATIONS_VOLUME_META.lastUpdated}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CertificatesBookReader;
