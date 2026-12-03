import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BrainCircuit,
  Mic,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ChatMessage } from '../../types';
import { Language } from '../../translations';
import { GitHubProfile } from '../../services/githubService';
import {
  duckAmbient,
  playClickSound,
  playHoverSound,
  unduckAmbient,
} from '../../utils/soundEngine';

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

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  useEffect(() => {
    setChatHistory([{ role: 'model', text: copy.initialMessage }]);
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, [language, copy.initialMessage]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis || isMutedRef.current) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'en' ? 'en-US' : language === 'es' ? 'es-ES' : 'zh-CN';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onstart = () => duckAmbient(0.2, 0.4);
    utterance.onend = () => unduckAmbient(0.8);
    utterance.onerror = () => unduckAmbient(0.8);
    window.speechSynthesis.speak(utterance);
  };

  const processMessage = async (text: string, overrideKnowledgeMode?: boolean) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    setChatHistory((prev) => [...prev, { role: 'user', text: trimmed }]);
    setPrompt('');
    setIsTyping(true);

    const activeMode = overrideKnowledgeMode !== undefined ? overrideKnowledgeMode : knowledgeMode;
    const { generateAIResponse } = await import('../../services/geminiService');
    const responseText = await generateAIResponse(trimmed, language, activeMode);

    setChatHistory((prev) => [...prev, { role: 'model', text: responseText }]);
    setIsTyping(false);
    speakText(responseText);
  };

  useEffect(() => {
    if (!pendingPrompt) return;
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
      ? 'Modo general · Sin restricción de archivo'
      : language === 'zh'
        ? '通用模式 · 自由问答'
        : 'General mode · Open assistant';

  const cleanLibraryLabel = libraryLabel.split('//')[0].trim();

  return (
    <div className="animate-panel-enter flex h-full w-full flex-col md:flex-row">
      {/* Primary Column: Conversational Assistant */}
      <div className="order-2 flex min-h-0 min-w-0 flex-1 flex-col md:order-1">
        {/* Clean Editorial Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 pt-6 pb-4 pr-16">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-white md:text-2xl">
              {copy.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">{copy.subtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleKnowledgeMode}
              onMouseEnter={playHoverSound}
              title={copy.knowledgeMode.tooltip}
              aria-pressed={knowledgeMode}
              className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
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
              <span className="hidden sm:inline">
                {knowledgeMode ? copy.knowledgeMode.active : copy.knowledgeMode.inactive}
              </span>
              <span className="sm:hidden">{knowledgeMode ? 'NotebookLM' : 'General'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound();
                setIsMuted((prev) => {
                  const next = !prev;
                  if (next && typeof window !== 'undefined' && window.speechSynthesis) {
                    window.speechSynthesis.cancel();
                  }
                  return next;
                });
              }}
              onMouseEnter={playHoverSound}
              aria-label={isMuted ? 'Unmute assistant voice' : 'Mute assistant voice'}
              aria-pressed={!isMuted}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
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

        {/* Quiet Metadata Grounding Bar (zero pulsing beacons or pill clusters) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.02] px-6 py-2.5 text-xs text-slate-400">
          <span className={knowledgeMode ? 'text-emerald-300/90' : 'text-slate-400'}>
            {groundedStatusText}
          </span>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onOpenLibrary();
            }}
            onMouseEnter={playHoverSound}
            className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
          >
            <span>{cleanLibraryLabel}</span>
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Conversation Feed (readable sans-serif prose) */}
        <div
          ref={chatContainerRef}
          role="log"
          aria-live="polite"
          aria-label="Conversation with the AI assistant"
          className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-6 py-5 scroll-smooth"
        >
          {chatHistory.map((msg, idx) => (
            <div
              key={idx}
              className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed md:max-w-[82%] ${
                  msg.role === 'user'
                    ? 'border border-violet-400/35 bg-violet-500/18 text-white'
                    : 'border border-white/10 bg-white/[0.04] text-slate-200'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-slate-400">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:120ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:240ms]" />
              </div>
            </div>
          )}
        </div>

        {/* Quick Question Prompts */}
        {!isTyping && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-white/10 px-6 py-2.5">
            {copy.quickQuestions.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  playClickSound();
                  void processMessage(q);
                }}
                onMouseEnter={playHoverSound}
                className="shrink-0 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300 transition-colors duration-150 hover:border-violet-400/45 hover:bg-violet-500/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Solid Input Bar (no backdrop-blur over WebGL) */}
        <div className="border-t border-white/10 bg-[#050811] px-4 py-3 md:px-6">
          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            <label htmlFor="assistant-prompt" className="sr-only">
              {copy.placeholder}
            </label>
            <input
              id="assistant-prompt"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={isListening ? 'Listening...' : copy.placeholder}
              className={`h-11 flex-1 rounded-lg border bg-white/[0.04] px-4 text-sm text-white placeholder:text-slate-500 transition-colors focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-violet-400/60 ${
                isListening ? 'border-rose-400/70' : 'border-white/12 focus:border-violet-400/60'
              }`}
            />

            <button
              type="button"
              onClick={handleMicClick}
              onMouseEnter={playHoverSound}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
              aria-pressed={isListening}
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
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
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-violet-500 px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-violet-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
            >
              <span>{copy.send}</span>
              <Send aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Secondary Column: Authentic Engineer Profile (no fake CPU load or arbitrary % bars) */}
      <aside className="custom-scrollbar order-1 flex w-full shrink-0 flex-col justify-between border-b border-white/10 bg-[#050912] p-6 md:order-2 md:w-72 md:border-b-0 md:border-l md:pt-14">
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
        </div>

        <div className="mt-6 border-t border-white/10 pt-4 text-xs text-slate-400">
          <p className="font-medium text-slate-300">{vaultTitle}</p>
          <p className="mt-1 leading-relaxed">
            {language === 'es'
              ? 'Respuestas fundamentadas en arquitectura, WebGL y apuntes reales de ingeniería.'
              : language === 'zh'
                ? '回答基于真实的架构文档、WebGL 工程实践与技术笔记。'
                : 'Grounded in real architecture notes, WebGL engineering docs, and project specs.'}
          </p>
        </div>
      </aside>
    </div>
  );
};

export default AboutChatPanel;
