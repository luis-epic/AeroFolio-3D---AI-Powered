import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  MessageSquare,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { NOTEBOOK_VAULT, type NotebookEntry } from '../../data/knowledgeVault';
import { CERTIFICATES_BOOK_ID, CERTIFICATIONS_VOLUME_META } from '../../data/certificates';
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

const BOOK_VOICE_VOLUME = 0.1; // Matches the 10% voice assistant volume preference

interface InteractiveBookReaderProps {
  bookId: string;
  onSelectBook: (bookId: string) => void;
  onClose: () => void;
  onAskAI?: (prompt: string) => void;
}

const TOTAL_SPREADS = 3;

export const InteractiveBookReader: React.FC<InteractiveBookReaderProps> = ({
  bookId,
  onSelectBook,
  onClose,
  onAskAI,
}) => {
  const { language } = useLanguage();
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev'>('next');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingVoice, setIsLoadingVoice] = useState(false);

  const ttsAbortRef = useRef<AbortController | null>(null);

  const book: NotebookEntry = useMemo(
    () => NOTEBOOK_VAULT.find((b) => b.id === bookId) ?? NOTEBOOK_VAULT[0],
    [bookId]
  );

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

  // Reset to opening spread & stop audio whenever book changes
  useEffect(() => {
    setSpreadIndex(0);
    stopNarration();
  }, [bookId, stopNarration]);

  useEffect(() => {
    return () => {
      stopNarration();
    };
  }, [stopNarration]);

  const goToSpread = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_SPREADS - 1, nextIdx));
      if (clamped === spreadIndex) return;
      setTurnDirection(clamped > spreadIndex ? 'next' : 'prev');
      stopNarration();
      playPageTurnSound();
      setSpreadIndex(clamped);
    },
    [spreadIndex, stopNarration]
  );

  // Keyboard navigation: Left/Right arrows flip pages, Escape closes book
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        playClickSound();
        onClose();
      } else if (e.key === 'ArrowRight') {
        goToSpread(spreadIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        goToSpread(spreadIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [goToSpread, onClose, spreadIndex]);

  const summaryText = book.summary[language] || book.summary.en;
  const takeawaysList = book.keyTakeaways[language] || book.keyTakeaways.en;
  const sampleNote = book.sampleNotes[language] || book.sampleNotes.en;
  const chapterOne = book.chapters[0];
  const chapterTwo = book.chapters[1];

  const labels = useMemo(() => {
    if (language === 'es') {
      return {
        volume: 'Volumen',
        prologue: 'Prólogo y síntesis',
        topicsTitle: 'Temas incluidos',
        chapterOneKicker: 'Capítulo 1',
        chapterTwoKicker: 'Capítulo 2',
        takeawaysTitle: 'Puntos clave de ingeniería',
        fieldNoteTitle: 'Nota de campo del autor',
        listen: 'Escuchar página',
        stopListen: 'Detener voz',
        loadingVoice: 'Preparando voz...',
        askAi: 'Preguntar al asistente',
        openNotebook: 'Abrir en NotebookLM',
        prevPage: 'Anterior',
        nextPage: 'Siguiente',
        close: 'Cerrar libro',
        pageOf: (p: number, total: number) => `Páginas ${p * 2 + 1}–${p * 2 + 2} de ${total * 2}`,
      };
    }
    if (language === 'zh') {
      return {
        volume: '卷',
        prologue: '序言与核心综述',
        topicsTitle: '涵盖主题',
        chapterOneKicker: '第一章',
        chapterTwoKicker: '第二章',
        takeawaysTitle: '核心工程要点',
        fieldNoteTitle: '作者实战笔记',
        listen: '朗读本页',
        stopListen: '停止朗读',
        loadingVoice: '正在生成语音...',
        askAi: '向语音助手提问',
        openNotebook: '在 NotebookLM 中打开',
        prevPage: '上一页',
        nextPage: '下一页',
        close: '合上书籍',
        pageOf: (p: number, total: number) => `第 ${p * 2 + 1}–${p * 2 + 2} 页 / 共 ${total * 2} 页`,
      };
    }
    return {
      volume: 'Volume',
      prologue: 'Prologue & Overview',
      topicsTitle: 'Covered Topics',
      chapterOneKicker: 'Chapter 1',
      chapterTwoKicker: 'Chapter 2',
      takeawaysTitle: 'Key Engineering Takeaways',
      fieldNoteTitle: 'Author Field Note',
      listen: 'Listen to page',
      stopListen: 'Stop narration',
      loadingVoice: 'Preparing voice...',
      askAi: 'Ask voice assistant',
      openNotebook: 'Open in NotebookLM',
      prevPage: 'Previous',
      nextPage: 'Next',
      close: 'Close book',
      pageOf: (p: number, total: number) => `Pages ${p * 2 + 1}–${p * 2 + 2} of ${total * 2}`,
    };
  }, [language]);

  const currentNarrationText = useMemo(() => {
    if (spreadIndex === 0) {
      return `${book.title}. ${summaryText}`;
    }
    if (spreadIndex === 1) {
      const h1 = chapterOne ? chapterOne.heading[language] || chapterOne.heading.en : '';
      const b1 = chapterOne ? chapterOne.body[language] || chapterOne.body.en : '';
      const h2 = chapterTwo ? chapterTwo.heading[language] || chapterTwo.heading.en : '';
      const b2 = chapterTwo ? chapterTwo.body[language] || chapterTwo.body.en : '';
      return `${h1}. ${b1} ${h2}. ${b2}`;
    }
    return `${labels.takeawaysTitle}. ${takeawaysList.join(' ')} ${sampleNote}`;
  }, [book.title, chapterOne, chapterTwo, labels.takeawaysTitle, language, sampleNote, spreadIndex, summaryText, takeawaysList]);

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
      const wavBlob = await synthesizeAssistantSpeech(
        currentNarrationText,
        language,
        controller.signal
      );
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
      // Graceful browser speech fallback
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        const utter = new SpeechSynthesisUtterance(currentNarrationText);
        utter.lang = language === 'es' ? 'es-ES' : language === 'zh' ? 'zh-CN' : 'en-US';
        utter.volume = BOOK_VOICE_VOLUME;
        utter.onstart = () => setIsSpeaking(true);
        utter.onend = () => setIsSpeaking(false);
        utter.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utter);
      }
    }
  }, [currentNarrationText, isLoadingVoice, isSpeaking, language, stopNarration]);

  const handleAskAboutBook = () => {
    playClickSound();
    stopNarration();
    if (!onAskAI) return;
    const askPrompt =
      language === 'es'
        ? `Explícame en detalle qué tienes en tu cuaderno de NotebookLM sobre "${book.title}" y cómo lo aplicas en tus proyectos.`
        : language === 'zh'
          ? `请详细介绍你在 NotebookLM 笔记《${book.title}》中记录的核心要点，以及你如何在项目中落地应用。`
          : `Explain in detail what you documented in your NotebookLM notebook about "${book.title}" and how you apply it to your software projects.`;
    onAskAI(askPrompt);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={book.title}
      className="pointer-events-auto fixed inset-0 z-30 flex flex-col items-center justify-center bg-[#02050d]/82 px-3 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] md:px-8 md:py-10"
    >
      <div className="relative flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/14 bg-[#080d18] shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        {/* Top editorial utility bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 md:px-6">
          <div className="min-w-0 flex items-center gap-2 text-xs text-slate-400">
            <span
              className="font-semibold"
              style={{ color: book.accentColor }}
            >
              {labels.volume} {book.volumeNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate text-slate-200">{book.shortTitle}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden tabular-nums sm:inline">
              {labels.pageOf(spreadIndex, TOTAL_SPREADS)}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleToggleNarration}
              onMouseEnter={playHoverSound}
              className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isSpeaking
                  ? 'border-cyan-400/50 bg-cyan-400/16 text-cyan-200'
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
              <span>
                {isLoadingVoice
                  ? labels.loadingVoice
                  : isSpeaking
                    ? labels.stopListen
                    : labels.listen}
              </span>
            </button>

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

        {/* Open Two-Page Book Spread */}
        <div
          key={`${book.id}-${spreadIndex}-${turnDirection}`}
          className="animate-panel-enter custom-scrollbar relative grid min-h-0 flex-1 grid-cols-1 divide-y divide-white/10 overflow-y-auto md:grid-cols-2 md:divide-x md:divide-y-0"
        >
          {/* Center book gutter shadow on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block md:absolute md:inset-y-0 md:left-1/2 md:w-10 md:-translate-x-1/2"
            style={{
              background:
                'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.45) 50%, rgba(0,0,0,0) 100%)',
            }}
          />

          {spreadIndex === 0 && (
            <>
              {/* Page 1: Title Plate & Topics */}
              <section className="flex flex-col justify-between bg-[#0b1220] px-6 py-7 md:px-10 md:py-10">
                <div className="space-y-5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-medium" style={{ color: book.accentColor }}>
                      {book.category}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">01</span>
                  </div>

                  <div
                    className="h-px w-16"
                    style={{ backgroundColor: book.accentColor, opacity: 0.7 }}
                  />

                  <h2 className="font-display text-2xl font-bold leading-tight tracking-tight text-white [text-wrap:balance] md:text-3xl">
                    {book.title}
                  </h2>

                  <p className="text-xs text-slate-400">
                    <span>{book.sourceBadge}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">{book.lastUpdated}</span>
                  </p>
                </div>

                <div className="mt-8 border-t border-white/10 pt-5">
                  <h3 className="text-xs font-semibold text-slate-400">{labels.topicsTitle}</h3>
                  <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs leading-relaxed text-slate-300">
                    {book.topics.map((topic, i) => (
                      <React.Fragment key={topic}>
                        {i > 0 && <span aria-hidden="true" className="text-slate-600">·</span>}
                        <span>{topic}</span>
                      </React.Fragment>
                    ))}
                  </p>
                </div>
              </section>

              {/* Page 2: Prologue & Summary */}
              <section className="flex flex-col justify-between bg-[#0d1526] px-6 py-7 md:px-10 md:py-10">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{labels.prologue}</span>
                    <span className="font-mono tabular-nums text-slate-500">02</span>
                  </div>

                  <p className="text-base leading-relaxed text-slate-200">{summaryText}</p>
                </div>

                <div className="mt-8 border-t border-white/10 pt-5">
                  <p className="text-sm italic leading-relaxed text-slate-300">
                    &ldquo;{sampleNote}&rdquo;
                  </p>
                </div>
              </section>
            </>
          )}

          {spreadIndex === 1 && (
            <>
              {/* Page 3: Chapter 1 */}
              <section className="flex flex-col justify-between bg-[#0b1220] px-6 py-7 md:px-10 md:py-10">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span style={{ color: book.accentColor }}>{labels.chapterOneKicker}</span>
                    <span className="font-mono tabular-nums text-slate-500">03</span>
                  </div>

                  <h3 className="font-display text-xl font-bold leading-snug text-white [text-wrap:balance] md:text-2xl">
                    {chapterOne?.heading[language] || chapterOne?.heading.en}
                  </h3>

                  <p className="text-sm leading-relaxed text-slate-300 md:text-base md:leading-relaxed">
                    {chapterOne?.body[language] || chapterOne?.body.en}
                  </p>
                </div>

                {chapterOne?.callout && (
                  <div className="mt-8 border-t border-white/10 pt-5">
                    <p className="text-sm font-medium leading-relaxed text-slate-200">
                      {chapterOne.callout[language] || chapterOne.callout.en}
                    </p>
                  </div>
                )}
              </section>

              {/* Page 4: Chapter 2 */}
              <section className="flex flex-col justify-between bg-[#0d1526] px-6 py-7 md:px-10 md:py-10">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span style={{ color: book.accentColor }}>{labels.chapterTwoKicker}</span>
                    <span className="font-mono tabular-nums text-slate-500">04</span>
                  </div>

                  <h3 className="font-display text-xl font-bold leading-snug text-white [text-wrap:balance] md:text-2xl">
                    {chapterTwo?.heading[language] || chapterTwo?.heading.en}
                  </h3>

                  <p className="text-sm leading-relaxed text-slate-300 md:text-base md:leading-relaxed">
                    {chapterTwo?.body[language] || chapterTwo?.body.en}
                  </p>
                </div>

                <div className="mt-8 border-t border-white/10 pt-5 text-xs text-slate-400">
                  <span>{book.title}</span>
                </div>
              </section>
            </>
          )}

          {spreadIndex === 2 && (
            <>
              {/* Page 5: Key Engineering Takeaways */}
              <section className="flex flex-col justify-between bg-[#0b1220] px-6 py-7 md:px-10 md:py-10">
                <div className="space-y-5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span style={{ color: book.accentColor }}>{labels.takeawaysTitle}</span>
                    <span className="font-mono tabular-nums text-slate-500">05</span>
                  </div>

                  <ol className="space-y-5">
                    {takeawaysList.map((item, idx) => (
                      <li key={idx} className="flex gap-3.5 text-sm leading-relaxed text-slate-200">
                        <span
                          className="shrink-0 font-mono text-xs font-semibold tabular-nums pt-0.5"
                          style={{ color: book.accentColor }}
                        >
                          0{idx + 1}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>

              {/* Page 6: Field Note & Direct Actions */}
              <section className="flex flex-col justify-between bg-[#0d1526] px-6 py-7 md:px-10 md:py-10">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{labels.fieldNoteTitle}</span>
                    <span className="font-mono tabular-nums text-slate-500">06</span>
                  </div>

                  <p className="text-base italic leading-relaxed text-slate-200">
                    &ldquo;{sampleNote}&rdquo;
                  </p>
                </div>

                <div className="mt-8 flex flex-col gap-2.5 border-t border-white/10 pt-6 sm:flex-row">
                  {onAskAI && (
                    <button
                      type="button"
                      onClick={handleAskAboutBook}
                      onMouseEnter={playHoverSound}
                      className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 text-xs font-semibold text-slate-950 whitespace-nowrap transition-colors duration-150 hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
                    >
                      <MessageSquare aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      <span>{labels.askAi}</span>
                    </button>
                  )}

                  <a
                    href={book.notebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={playClickSound}
                    onMouseEnter={playHoverSound}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 text-xs font-medium text-slate-100 whitespace-nowrap transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    <span>{labels.openNotebook}</span>
                    <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </a>
                </div>
              </section>
            </>
          )}
        </div>

        {/* Bottom Book Shelf Switcher & Page Turn Controls */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#070b14] px-4 py-3 md:px-6">
          {/* Volume switcher */}
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
            {NOTEBOOK_VAULT.map((entry) => {
              const active = entry.id === book.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    if (!active) {
                      playPageTurnSound();
                      onSelectBook(entry.id);
                    }
                  }}
                  onMouseEnter={playHoverSound}
                  title={entry.title}
                  className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    active
                      ? 'bg-white/14 text-white'
                      : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                  }`}
                >
                  <span style={{ color: active ? entry.accentColor : undefined }}>
                    {entry.volumeNumber}
                  </span>
                  <span className="hidden lg:inline">{entry.shortTitle}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                playPageTurnSound();
                stopNarration();
                onSelectBook(CERTIFICATES_BOOK_ID);
              }}
              onMouseEnter={playHoverSound}
              title={CERTIFICATIONS_VOLUME_META.title[language]}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-slate-400 whitespace-nowrap transition-colors duration-150 hover:bg-[#e5b96f]/12 hover:text-[#f5d59b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b96f]"
            >
              <span className="text-[#e5b96f]">{CERTIFICATIONS_VOLUME_META.volumeNumber}</span>
              <span className="hidden lg:inline">
                {language === 'es'
                  ? 'Certificaciones'
                  : language === 'zh'
                    ? '专业认证'
                    : 'Certifications'}
              </span>
            </button>
          </div>

          {/* Previous / Next Page Turn */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={spreadIndex === 0}
              onClick={() => goToSpread(spreadIndex - 1)}
              onMouseEnter={playHoverSound}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 text-xs font-medium text-slate-200 whitespace-nowrap transition-colors duration-150 hover:border-white/25 hover:bg-white/[0.08] disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{labels.prevPage}</span>
            </button>

            <button
              type="button"
              disabled={spreadIndex === TOTAL_SPREADS - 1}
              onClick={() => goToSpread(spreadIndex + 1)}
              onMouseEnter={playHoverSound}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 text-xs font-medium text-slate-200 whitespace-nowrap transition-colors duration-150 hover:border-white/25 hover:bg-white/[0.08] disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span>{labels.nextPage}</span>
              <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveBookReader;
