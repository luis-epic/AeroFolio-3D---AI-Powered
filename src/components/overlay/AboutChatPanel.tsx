import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  BrainCircuit,
  Loader2,
  Mic,
  Send,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CERTIFICATES_CATALOG } from '../../data/certificates';
import type { ChatMessage, Language } from '../../types';
import { GitHubProfile } from '../../services/githubService';
import {
  duckAmbient,
  playClickSound,
  playHoverSound,
  playSpeechBlob,
  stopSpeechPlayback,
  unduckAmbient,
  unlockSpeechAudio,
} from '../../utils/soundEngine';

const ASSISTANT_VOICE_VOLUME = 0.1; // 10% default voice volume

interface SpeechRecognitionResultLike {
  0: {
    transcript: string;
  };
}

interface SpeechRecognitionEventLike {
  results: {
    0: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface WindowWithSpeechRecognition extends Window {
  webkitSpeechRecognition?: SpeechRecognitionCtor;
  SpeechRecognition?: SpeechRecognitionCtor;
}

export interface AboutCopy {
  title: string;
  subtitle: string;
  placeholder: string;
  send: string;
  initialMessage: string;
  quickQuestions: string[];
  knowledgeMode: {
    active: string;
    inactive: string;
    tooltip: string;
    switchedToActive: string;
    switchedToInactive: string;
  };
}

interface AboutChatPanelProps {
  language: Language;
  copy: AboutCopy;
  pillars: string[];
  libraryLabel: string;
  githubData: GitHubProfile | null;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onOpenLibrary: () => void;
  onOpenCertificates?: () => void;
}

/**
 * Selects the most natural male system voice if the browser fallback is ever needed.
 */
function pickMaleFallbackVoice(lang: Language): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const prefix = lang === 'es' ? 'es' : lang === 'zh' ? 'zh' : 'en';
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  const pool = langVoices.length > 0 ? langVoices : voices;
  const maleHints = /jorge|diego|carlos|juan|pablo|alvaro|mateo|raul|daniel|david|james|alex|thomas|guy|male|yunxi|yunjian|kangkang/i;
  return pool.find((v) => maleHints.test(v.name)) || pool[0] || null;
}

const AboutChatPanel: React.FC<AboutChatPanelProps> = ({
  language,
  copy,
  pillars,
  libraryLabel,
  githubData,
  pendingPrompt,
  onConsumePendingPrompt,
  onOpenLibrary,
  onOpenCertificates,
}) => {
  const [prompt, setPrompt] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { role: 'model', text: copy.initialMessage },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [knowledgeMode, setKnowledgeMode] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [mobileTab, setMobileTab] = useState<'chat' | 'profile'>('chat');
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [loadingVoiceIndex, setLoadingVoiceIndex] = useState<number | null>(null);

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const chatHistoryRef = useRef(chatHistory);
  chatHistoryRef.current = chatHistory;
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  const stopAssistantVoice = useCallback(() => {
    ttsAbortRef.current?.abort();
    ttsAbortRef.current = null;
    stopSpeechPlayback();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setLoadingVoiceIndex(null);
    setSpeakingIndex(null);
    unduckAmbient(0.8);
  }, []);

  useEffect(() => {
    setChatHistory([{ role: 'model', text: copy.initialMessage }]);
    stopAssistantVoice();
  }, [language, copy.initialMessage, stopAssistantVoice]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      stopAssistantVoice();
    };
  }, [stopAssistantVoice]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  const speakFallbackBrowserVoice = useCallback(
    (text: string, messageIndex: number) => {
      if (typeof window === 'undefined' || !window.speechSynthesis || isMutedRef.current) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'en' ? 'en-US' : language === 'es' ? 'es-ES' : 'zh-CN';
      const maleVoice = pickMaleFallbackVoice(language);
      if (maleVoice) utterance.voice = maleVoice;
      utterance.volume = ASSISTANT_VOICE_VOLUME;
      utterance.rate = 0.96;
      utterance.pitch = 0.92;
      utterance.onstart = () => {
        setSpeakingIndex(messageIndex);
        duckAmbient(0.2, 0.4);
      };
      utterance.onend = () => {
        setSpeakingIndex(null);
        unduckAmbient(0.8);
      };
      utterance.onerror = () => {
        setSpeakingIndex(null);
        unduckAmbient(0.8);
      };
      window.speechSynthesis.speak(utterance);
    },
    [language]
  );

  const speakText = useCallback(
    async (text: string, messageIndex: number, forcePlay = false) => {
      if (!forcePlay && isMutedRef.current) return;
      stopAssistantVoice();

      const abortController = new AbortController();
      ttsAbortRef.current = abortController;
      setLoadingVoiceIndex(messageIndex);

      try {
        const { synthesizeAssistantSpeech } = await import('../../services/geminiService');
        const wavBlob = await synthesizeAssistantSpeech(text, language, abortController.signal);
        if (abortController.signal.aborted || (!forcePlay && isMutedRef.current)) {
          setLoadingVoiceIndex(null);
          return;
        }

        await playSpeechBlob(wavBlob, ASSISTANT_VOICE_VOLUME, {
          signal: abortController.signal,
          onStart: () => {
            setLoadingVoiceIndex(null);
            setSpeakingIndex(messageIndex);
            duckAmbient(0.2, 0.4);
          },
          onEnd: () => {
            setSpeakingIndex(null);
            unduckAmbient(0.8);
          },
        });
      } catch (err) {
        if (abortController.signal.aborted) {
          setLoadingVoiceIndex(null);
          return;
        }
        console.warn('[voice] Falling back to browser male speech synthesis:', err);
        setLoadingVoiceIndex(null);
        speakFallbackBrowserVoice(text, messageIndex);
      }
    },
    [language, speakFallbackBrowserVoice, stopAssistantVoice]
  );

  const processMessage = async (text: string, overrideKnowledgeMode?: boolean) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    unlockSpeechAudio();
    stopAssistantVoice();

    const priorHistory = chatHistoryRef.current.slice(-6);
    const nextHistory = [...chatHistoryRef.current, { role: 'user' as const, text: trimmed }];
    setChatHistory(nextHistory);
    setPrompt('');
    setIsTyping(true);

    const activeMode = overrideKnowledgeMode !== undefined ? overrideKnowledgeMode : knowledgeMode;
    const { generateAIResponse } = await import('../../services/geminiService');
    const responseText = await generateAIResponse(trimmed, language, activeMode, priorHistory);

    const replyIndex = nextHistory.length;
    setChatHistory((prev) => [...prev, { role: 'model', text: responseText }]);
    setIsTyping(false);
    void speakText(responseText, replyIndex);
  };

  useEffect(() => {
    if (!pendingPrompt) return;
    setMobileTab('chat');
    setKnowledgeMode(true);
    void processMessage(pendingPrompt, true);
    onConsumePendingPrompt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleToggleKnowledgeMode = () => {
    playClickSound();
    setKnowledgeMode((prev) => {
      const next = !prev;
      const notice = next
        ? copy.knowledgeMode.switchedToActive
        : copy.knowledgeMode.switchedToInactive;
      setChatHistory((curr) => [...curr, { role: 'model', text: notice }]);
      return next;
    });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    playClickSound();
    void processMessage(prompt);
  };

  const handleMicClick = () => {
    playClickSound();
    const speechWindow = window as WindowWithSpeechRecognition;
    const SpeechCtor = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!SpeechCtor) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    stopAssistantVoice();

    const recognition = new SpeechCtor();
    recognition.lang = language === 'en' ? 'en-US' : language === 'es' ? 'es-ES' : 'zh-CN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    setIsListening(true);
    recognition.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript ?? '';
      setPrompt(text);
      void processMessage(text);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const focusTitle =
    language === 'es'
      ? 'Áreas de Especialidad'
      : language === 'zh'
        ? '核心工程方向'
        : 'Core Engineering Focus';
  const vaultTitle =
    language === 'es'
      ? 'Base de conocimiento'
      : language === 'zh'
        ? '知识档案'
        : 'Knowledge Grounding';
  const groundedStatusText = knowledgeMode
    ? language === 'es'
      ? 'NotebookLM activo · 5 cuadernos sincronizados'
      : language === 'zh'
        ? 'NotebookLM 已启用 · 同步 5 份档案'
        : 'NotebookLM active · 5 notebooks synced'
    : language === 'es'
      ? 'Conversación abierta · Explicaciones claras'
      : language === 'zh'
        ? '自由对话 · 通俗讲解'
        : 'Open conversation · Clear explanations';

  const voiceActionCopy = {
    listen: language === 'es' ? 'Escuchar' : language === 'zh' ? '朗读' : 'Listen',
    loading: language === 'es' ? 'Preparando voz...' : language === 'zh' ? '生成语音...' : 'Preparing voice...',
    stop: language === 'es' ? 'Detener' : language === 'zh' ? '停止' : 'Stop',
  };

  const mobileChatLabel =
    language === 'es' ? 'Chat IA' : language === 'zh' ? 'AI 对话' : 'AI Chat';
  const mobileProfileLabel =
    language === 'es' ? 'Perfil' : language === 'zh' ? '个人简介' : 'Profile';
  const certificationsButtonLabel =
    language === 'es'
      ? `Ver Certificaciones (${CERTIFICATES_CATALOG.length})`
      : language === 'zh'
        ? `查看专业认证 (${CERTIFICATES_CATALOG.length})`
        : `View Certifications (${CERTIFICATES_CATALOG.length})`;
  const certificationsShortLabel =
    language === 'es'
      ? 'Certificaciones'
      : language === 'zh'
        ? '专业认证'
        : 'Certifications';

  const cleanLibraryLabel = libraryLabel.split('//')[0].trim();

  return (
    <div className="animate-panel-enter flex min-h-0 flex-1 w-full flex-col overflow-hidden md:flex-row">
      {/* Unified Compact Mobile Header (replaces 3 stacked bars so chat gets maximum height on phones) */}
      <div className="shrink-0 border-b border-white/10 px-3.5 pt-1.5 pb-2.5 md:hidden">
        {/* Title row clears top-right close button without squeezing the toolbar below */}
        <div className="min-w-0 pr-12">
          <h2 className="truncate font-display text-[15px] font-bold tracking-tight text-white">
            {copy.title}
          </h2>
          <p
            className={`mt-0.5 truncate text-[11px] ${
              knowledgeMode ? 'text-emerald-300/90' : 'text-slate-400'
            }`}
          >
            {groundedStatusText}
          </p>
        </div>

        {/* Full-width balanced mobile controls: [Chat | Perfil] + NotebookLM + Library + Voice */}
        <div className="mt-2.5 flex items-center gap-1.5">
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-0.5">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setMobileTab('chat');
              }}
              className={`h-8 truncate rounded-md px-2 text-xs font-semibold transition-colors ${
                mobileTab === 'chat'
                  ? 'bg-violet-500/25 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {mobileChatLabel}
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setMobileTab('profile');
              }}
              className={`h-8 truncate rounded-md px-2 text-xs font-semibold transition-colors ${
                mobileTab === 'profile'
                  ? 'bg-violet-500/25 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {mobileProfileLabel}
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleKnowledgeMode}
            title={copy.knowledgeMode.tooltip}
            aria-label={knowledgeMode ? copy.knowledgeMode.active : copy.knowledgeMode.inactive}
            aria-pressed={knowledgeMode}
            className={`inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
              knowledgeMode
                ? 'border-emerald-400/40 bg-emerald-500/12 text-emerald-200'
                : 'border-white/12 bg-white/[0.04] text-slate-300'
            }`}
          >
            {knowledgeMode ? (
              <BrainCircuit aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
            ) : (
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            )}
            <span className="hidden min-[380px]:inline">
              {knowledgeMode
                ? language === 'es'
                  ? 'Notas'
                  : language === 'zh'
                    ? '笔记'
                    : 'Notes'
                : language === 'es'
                  ? 'Libre'
                  : language === 'zh'
                    ? '自由'
                    : 'Open'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              onOpenLibrary();
            }}
            aria-label={cleanLibraryLabel}
            title={cleanLibraryLabel}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-cyan-300 transition-colors duration-150 hover:border-cyan-400/40 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              setIsMuted((prev) => {
                const next = !prev;
                if (next) stopAssistantVoice();
                return next;
              });
            }}
            aria-label={isMuted ? 'Unmute assistant voice' : 'Mute assistant voice'}
            aria-pressed={!isMuted}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
              isMuted
                ? 'border-white/12 bg-white/[0.03] text-slate-400'
                : 'border-violet-400/45 bg-violet-500/15 text-violet-200'
            }`}
          >
            {isMuted ? (
              <VolumeX aria-hidden="true" className="h-3.5 w-3.5" />
            ) : (
              <Volume2 aria-hidden="true" className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Primary Column: Conversational Assistant */}
      <div
        className={`${
          mobileTab === 'chat' ? 'flex' : 'hidden'
        } min-h-0 min-w-0 flex-1 flex-col md:order-1 md:flex`}
      >
        {/* Clean Editorial Header (Desktop only; mobile uses unified compact bar above) */}
        <div className="hidden flex-wrap items-center justify-between gap-2 border-b border-white/10 px-6 pt-6 pb-4 pr-16 md:flex">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-white md:text-2xl">
              {copy.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">{copy.subtitle}</p>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleToggleKnowledgeMode}
              onMouseEnter={playHoverSound}
              title={copy.knowledgeMode.tooltip}
              aria-pressed={knowledgeMode}
              className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                knowledgeMode
                  ? 'border-emerald-400/40 bg-emerald-500/12 text-emerald-200 hover:border-emerald-400/70'
                  : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              {knowledgeMode ? (
                <BrainCircuit aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-300" />
              ) : (
                <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
              )}
              <span>
                {knowledgeMode ? copy.knowledgeMode.active : copy.knowledgeMode.inactive}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound();
                setIsMuted((prev) => {
                  const next = !prev;
                  if (next) stopAssistantVoice();
                  return next;
                });
              }}
              onMouseEnter={playHoverSound}
              aria-label={isMuted ? 'Unmute assistant voice' : 'Mute assistant voice'}
              aria-pressed={!isMuted}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                isMuted
                  ? 'border-white/12 bg-white/[0.03] text-slate-400 hover:text-white'
                  : 'border-violet-400/45 bg-violet-500/15 text-violet-200 hover:border-violet-300'
              }`}
            >
              {isMuted ? (
                <VolumeX aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Volume2 aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Quiet Metadata Grounding Bar (Desktop only; merged into mobile header subtitle) */}
        <div className="hidden flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.02] px-6 py-2.5 text-xs text-slate-400 md:flex">
          <span className={knowledgeMode ? 'text-emerald-300/90' : 'text-slate-400'}>
            {groundedStatusText}
          </span>
          <div className="flex items-center gap-4">
            {onOpenCertificates && (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  onOpenCertificates();
                }}
                onMouseEnter={playHoverSound}
                className="inline-flex items-center gap-1 rounded text-xs font-medium text-[#e5b96f] transition-colors hover:text-[#f5d59b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b96f]"
              >
                <Award aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span>{certificationsShortLabel}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onOpenLibrary();
              }}
              onMouseEnter={playHoverSound}
              className="inline-flex items-center gap-1 rounded text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span>{cleanLibraryLabel}</span>
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Conversation Feed (spacious, break-words & overscroll-contain on mobile) */}
        <div
          ref={chatContainerRef}
          role="log"
          aria-live="polite"
          aria-label="Conversation with the AI assistant"
          className="custom-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 py-3 scroll-smooth md:space-y-4 md:px-6 md:py-5"
        >
          {chatHistory.map((msg, idx) => {
            const isModel = msg.role === 'model';
            const isLoadingThis = loadingVoiceIndex === idx;
            const isSpeakingThis = speakingIndex === idx;
            return (
              <div
                key={idx}
                className={`flex w-full ${isModel ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[92%] break-words rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed md:max-w-[82%] md:rounded-xl md:px-4 md:py-3 md:text-sm ${
                    isModel
                      ? 'border border-white/10 bg-white/[0.04] text-slate-200'
                      : 'border border-violet-400/35 bg-violet-500/18 text-white'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                  {isModel && (
                    <div className="mt-1.5 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          playClickSound();
                          unlockSpeechAudio();
                          if (isSpeakingThis || isLoadingThis) {
                            stopAssistantVoice();
                          } else {
                            setIsMuted(false);
                            void speakText(msg.text, idx, true);
                          }
                        }}
                        className={`inline-flex min-h-[28px] items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                          isSpeakingThis
                            ? 'text-cyan-300 hover:text-cyan-200'
                            : isLoadingThis
                              ? 'text-violet-300'
                              : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {isLoadingThis ? (
                          <>
                            <Loader2 aria-hidden="true" className="h-3 w-3 animate-spin" />
                            <span>{voiceActionCopy.loading}</span>
                          </>
                        ) : isSpeakingThis ? (
                          <>
                            <Square aria-hidden="true" className="h-2.5 w-2.5 fill-current" />
                            <span>{voiceActionCopy.stop}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 aria-hidden="true" className="h-3 w-3" />
                            <span>{voiceActionCopy.listen}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-slate-400 md:rounded-xl">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:120ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:240ms]" />
              </div>
            </div>
          )}
        </div>

        {/* Quick Question Prompts (slim horizontal snap rail on mobile) */}
        {!isTyping && (
          <div className="no-scrollbar flex shrink-0 snap-x snap-mandatory gap-1.5 overflow-x-auto border-t border-white/10 px-3 py-1.5 md:gap-2 md:px-6 md:py-2.5">
            {copy.quickQuestions.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  playClickSound();
                  void processMessage(q);
                }}
                onMouseEnter={playHoverSound}
                className="shrink-0 snap-start whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.03] px-2.5 py-1.5 text-[11.5px] text-slate-300 transition-colors duration-150 hover:border-violet-400/45 hover:bg-violet-500/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 md:px-3 md:text-xs"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Solid Input Bar (16px font on mobile prevents iOS Safari auto-zoom) */}
        <div className="shrink-0 border-t border-white/10 bg-[#050811] px-3 py-2 md:px-6 md:py-3">
          <form onSubmit={handleSendMessage} className="flex items-center gap-1.5 md:gap-2">
            <label htmlFor="assistant-prompt" className="sr-only">
              {copy.placeholder}
            </label>
            <input
              id="assistant-prompt"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={isListening ? 'Listening...' : copy.placeholder}
              className={`h-10 min-w-0 flex-1 rounded-lg border bg-white/[0.04] px-3 text-[16px] text-white placeholder:text-slate-500 transition-colors focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-violet-400/60 sm:h-11 sm:px-3.5 md:px-4 md:text-sm ${
                isListening ? 'border-rose-400/70' : 'border-white/12 focus:border-violet-400/60'
              }`}
            />

            <button
              type="button"
              onClick={handleMicClick}
              onMouseEnter={playHoverSound}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
              aria-pressed={isListening}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 sm:h-11 sm:w-11 ${
                isListening
                  ? 'border-rose-400 bg-rose-500/20 text-rose-300'
                  : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-violet-400/40 hover:text-white'
              }`}
            >
              <Mic aria-hidden="true" className="h-4 w-4" />
            </button>

            <button
              type="submit"
              onMouseEnter={playHoverSound}
              disabled={isTyping || !prompt.trim()}
              aria-label={copy.send}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-violet-500 text-xs font-semibold text-white transition-colors duration-150 hover:bg-violet-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 sm:h-11 sm:w-auto sm:min-w-[44px] sm:px-4"
            >
              <span className="hidden sm:inline">{copy.send}</span>
              <Send aria-hidden="true" className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Secondary Column: Authentic Engineer Profile (Dedicated scrollable tab on mobile; side column on desktop) */}
      <aside
        className={`custom-scrollbar ${
          mobileTab === 'profile' ? 'flex' : 'hidden'
        } min-h-0 flex-1 flex-col justify-between overflow-y-auto overscroll-contain bg-[#050912] p-4 md:order-2 md:flex md:w-72 md:flex-none md:border-l md:border-white/10 md:p-6 md:pt-14`}
      >
        <div className="space-y-6">
          <div className="flex items-center gap-4 md:flex-col md:text-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-slate-900 md:h-20 md:w-20">
              {!avatarFailed ? (
                <img
                  src={githubData?.avatar_url || 'https://avatars.githubusercontent.com/luis-epic'}
                  alt="Luis Martinez"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                  onError={() => setAvatarFailed(true)}
                />
              ) : (
                <span className="font-display text-lg font-bold text-cyan-300">LM</span>
              )}
            </div>

            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold tracking-tight text-white">
                {githubData?.name || 'Luis Martinez'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300 text-pretty">
                {githubData?.bio || 'AI Systems Engineer & Full Stack Creative Architect'}
              </p>
              {githubData?.location && (
                <p className="mt-1.5 text-xs text-slate-400">{githubData.location}</p>
              )}
            </div>
          </div>

          <div className="border-t border-white/10 pt-5">
            <h4 className="font-display text-xs font-semibold text-slate-400">
              {focusTitle}
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-200">
              {pillars.map((pillar) => (
                <li key={pillar} className="border-b border-white/[0.06] pb-2 last:border-b-0 last:pb-0">
                  {pillar}
                </li>
              ))}
            </ul>
          </div>
          {onOpenCertificates && (
            <div className="border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  onOpenCertificates();
                }}
                onMouseEnter={playHoverSound}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#e5b96f]/35 bg-[#e5b96f]/12 px-4 text-xs font-semibold text-[#f5d59b] whitespace-nowrap transition-colors duration-150 hover:border-[#e5b96f] hover:bg-[#e5b96f] hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b96f]"
              >
                <Award aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{certificationsButtonLabel}</span>
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 border-t border-white/10 pt-4 text-xs text-slate-400">
          <p className="font-medium text-slate-300">{vaultTitle}</p>
          <p className="mt-1 leading-relaxed">
            {language === 'es'
              ? 'Respuestas fundamentadas en arquitectura, WebGL, certificaciones y apuntes reales de ingeniería.'
              : language === 'zh'
                ? '回答基于真实的架构文档、WebGL 工程实践、专业认证与技术笔记。'
                : 'Grounded in real architecture notes, WebGL engineering docs, certifications, and project specs.'}
          </p>
        </div>
      </aside>
    </div>
  );
};

export default AboutChatPanel;
