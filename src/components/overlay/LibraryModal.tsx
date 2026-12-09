import React, { useState } from 'react';
import {
  BookOpen,
  Box,
  BrainCircuit,
  ExternalLink,
  MessageSquare,
} from 'lucide-react';
import { LibraryItem } from '../../types';
import { NOTEBOOK_VAULT } from '../../data/knowledgeVault';
import { useLanguage } from '../../contexts/LanguageContext';
import { playBookOpenSound, playClickSound, playHoverSound } from '../../utils/soundEngine';

interface LibraryModalProps {
  title: string;
  subtitle: string;
  items: LibraryItem[];
  filterLabels: {
    all: string;
    arch: string;
    threeD: string;
    ai: string;
    ui: string;
  };
  readLinkLabel: string;
  statusLabel: string;
  onAskAI?: (prompt: string) => void;
  onOpenBook?: (bookId: string) => void;
  onExplore3D?: () => void;
}

export const LibraryModal: React.FC<LibraryModalProps> = ({
  title,
  subtitle,
  items,
  filterLabels,
  readLinkLabel,
  statusLabel,
  onAskAI,
  onOpenBook,
  onExplore3D,
}) => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'books' | 'notebooks'>('notebooks');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: filterLabels.all },
    { id: 'Systems & Architecture', label: filterLabels.arch },
    { id: '3D & Creative Web', label: filterLabels.threeD },
    { id: 'Generative AI & LLMs', label: filterLabels.ai },
    { id: 'UI & Product Engineering', label: filterLabels.ui },
  ];

  const filteredItems = items.filter((item) => {
    if (selectedCategory === 'all') return true;
    return (
      item.category.toLowerCase().includes(selectedCategory.toLowerCase()) ||
      selectedCategory.toLowerCase().includes(item.category.toLowerCase())
    );
  });

  const filteredNotebooks = NOTEBOOK_VAULT.filter((nb) => {
    if (selectedCategory === 'all') return true;
    return (
      nb.category.toLowerCase().includes(selectedCategory.toLowerCase()) ||
      selectedCategory.toLowerCase().includes(nb.category.toLowerCase())
    );
  });

  const cleanTitle = title.replace(/\s*\/\/\s*/g, ' — ');

  const tabLabels = {
    notebooks:
      language === 'es'
        ? 'Cuadernos NotebookLM (5)'
        : language === 'zh'
          ? 'NotebookLM 笔记档案 (5)'
          : 'NotebookLM Notebooks (5)',
    notebooksShort:
      language === 'es' ? 'Cuadernos (5)' : language === 'zh' ? '笔记 (5)' : 'Notebooks (5)',
    books:
      language === 'es'
        ? 'Bibliografía Fundamental (5)'
        : language === 'zh'
          ? '核心文献与经典 (5)'
          : 'Foundational Books (5)',
    booksShort:
      language === 'es' ? 'Libros (5)' : language === 'zh' ? '书籍 (5)' : 'Books (5)',
  };

  const askAiButtonLabel =
    language === 'es'
      ? 'Consultar a la IA'
      : language === 'zh'
        ? '向 AI 助手提问'
        : 'Ask AI Assistant';

  const takeawaysHeading =
    language === 'es'
      ? 'Puntos clave de ingeniería'
      : language === 'zh'
        ? '核心工程要点'
        : 'Key Engineering Takeaways';

  const openBookLabel =
    language === 'es'
      ? 'Abrir libro'
      : language === 'zh'
        ? '打开互动书籍'
        : 'Open book';

  const explore3DLabel =
    language === 'es'
      ? 'Ver libros en 3D'
      : language === 'zh'
        ? '浏览 3D 书架'
        : 'Explore 3D books';

  return (
    <div className="animate-panel-enter flex min-h-0 flex-1 flex-col text-left">
      {/* Header & Controls */}
      <div className="shrink-0 border-b border-white/10 px-4 pt-2.5 pb-3 pr-16 md:px-6 md:pt-6 md:pb-4">
        <h2 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl md:text-2xl">
          {cleanTitle}
        </h2>
        <p className="mt-1 hidden max-w-2xl text-sm text-slate-400 sm:block">{subtitle}</p>

        {/* Primary Segmented Switch + Optional 3D Books View */}
        <div className="mt-3 flex flex-wrap items-center gap-2 md:mt-4">
          <div className="grid w-full grid-cols-2 gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1 md:inline-flex md:w-auto">
            <button
              type="button"
              onClick={() => {
                setActiveTab('notebooks');
                playClickSound();
              }}
              onMouseEnter={playHoverSound}
              className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 md:h-9 md:gap-2 md:px-3.5 ${
                activeTab === 'notebooks'
                  ? 'bg-cyan-400/18 text-cyan-200'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BrainCircuit aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">{tabLabels.notebooksShort}</span>
              <span className="hidden sm:inline">{tabLabels.notebooks}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('books');
                playClickSound();
              }}
              onMouseEnter={playHoverSound}
              className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 md:h-9 md:gap-2 md:px-3.5 ${
                activeTab === 'books'
                  ? 'bg-cyan-400/18 text-cyan-200'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">{tabLabels.booksShort}</span>
              <span className="hidden sm:inline">{tabLabels.books}</span>
            </button>
          </div>

          {onExplore3D && (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onExplore3D();
              }}
              onMouseEnter={playHoverSound}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3.5 text-xs font-medium text-cyan-200 whitespace-nowrap transition-colors duration-150 hover:bg-cyan-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 md:h-11"
            >
              <Box aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>{explore3DLabel}</span>
            </button>
          )}
        </div>

        {/* Category Filter Tabs (Single-row horizontal swipe on mobile; wrapped on desktop) */}
        <div className="no-scrollbar -mx-4 mt-2.5 flex flex-nowrap gap-1.5 overflow-x-auto px-4 md:mx-0 md:mt-3 md:flex-wrap md:px-0">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  playClickSound();
                }}
                onMouseEnter={playHoverSound}
                className={`h-9 shrink-0 rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 md:h-8 ${
                  isActive
                    ? 'bg-white/14 text-white'
                    : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Feed (whitespace + 1px hairlines, zero nested boxes or left accent stripes) */}
      <div className="custom-scrollbar flex-1 overflow-y-auto px-4 py-3 md:px-6 md:py-4">
        {activeTab === 'notebooks' && (
          <div className="divide-y divide-white/10">
            {filteredNotebooks.map((nb) => {
              const summaryText = nb.summary[language] || nb.summary.en;
              const takeawaysList = nb.keyTakeaways[language] || nb.keyTakeaways.en;
              const sampleNote = nb.sampleNotes[language] || nb.sampleNotes.en;

              return (
                <article
                  key={nb.id}
                  onMouseEnter={playHoverSound}
                  className="py-6 first:pt-2 last:pb-4"
                >
                  <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
                    <div className="min-w-0 flex-1 space-y-3">
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                        <span className="font-medium text-cyan-300">{nb.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{nb.sourceBadge}</span>
                      </p>

                      <h3 className="font-display text-lg font-bold tracking-tight text-white md:text-xl">
                        {nb.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-slate-300">{summaryText}</p>

                      <div className="pt-1">
                        <h4 className="text-xs font-semibold text-slate-400">
                          {takeawaysHeading}
                        </h4>
                        <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-300 marker:text-cyan-400/70">
                          {takeawaysList.map((point, idx) => (
                            <li key={idx} className="leading-relaxed">
                              {point}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <p className="pt-1 text-xs italic leading-relaxed text-slate-400">
                        &ldquo;{sampleNote}&rdquo;
                      </p>

                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-slate-500">
                        {nb.topics.map((topic, idx) => (
                          <React.Fragment key={topic}>
                            {idx > 0 && <span aria-hidden="true">·</span>}
                            <span>{topic}</span>
                          </React.Fragment>
                        ))}
                      </p>
                    </div>

                    <div className="grid w-full shrink-0 grid-cols-2 gap-2 md:flex md:w-auto md:flex-col">
                      {onOpenBook && (
                        <button
                          type="button"
                          onClick={() => {
                            playBookOpenSound();
                            onOpenBook(nb.id);
                          }}
                          onMouseEnter={playHoverSound}
                          className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-cyan-400 px-3 text-xs font-semibold text-slate-950 whitespace-nowrap transition-colors duration-150 hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 md:col-span-1 md:h-10 md:px-4"
                        >
                          <BookOpen aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                          <span>{openBookLabel}</span>
                        </button>
                      )}

                      {onAskAI && (
                        <button
                          type="button"
                          onClick={() => {
                            playClickSound();
                            const askPrompt =
                              language === 'es'
                                ? `Explícame en detalle qué tienes en tu cuaderno de NotebookLM sobre "${nb.title}" y cómo lo aplicas en tus proyectos.`
                                : language === 'zh'
                                  ? `请详细介绍你在 NotebookLM 笔记《${nb.title}》中记录的核心要点，以及你如何在项目中落地应用。`
                                  : `Explain in detail what you documented in your NotebookLM notebook about "${nb.title}" and how you apply it to your software projects.`;
                            onAskAI(askPrompt);
                          }}
                          onMouseEnter={playHoverSound}
                          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-3 text-xs font-medium text-slate-100 whitespace-nowrap transition-colors duration-150 hover:border-cyan-400/50 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 md:h-10 md:px-4"
                        >
                          <MessageSquare aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                          <span className="truncate">{askAiButtonLabel}</span>
                        </button>
                      )}

                      <a
                        href={nb.notebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={playClickSound}
                        onMouseEnter={playHoverSound}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-3 text-xs font-medium text-slate-100 whitespace-nowrap transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 md:h-10 md:px-4"
                      >
                        <span>NotebookLM</span>
                        <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {activeTab === 'books' && (
          <div className="divide-y divide-white/10">
            {filteredItems.map((item) => {
              const tags = item.tag
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean);

              return (
                <article
                  key={item.id}
                  onMouseEnter={playHoverSound}
                  className="py-6 first:pt-2 last:pb-4"
                >
                  <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                        <span className="font-medium text-cyan-300">{item.category}</span>
                        {item.year && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.year}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{statusLabel}</span>
                      </p>

                      <div>
                        <h3 className="font-display text-lg font-bold tracking-tight text-white md:text-xl">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-400">{item.author}</p>
                      </div>

                      <p className="text-sm leading-relaxed text-slate-300">{item.description}</p>
                      <p className="text-sm leading-relaxed text-slate-200/90">
                        <span className="font-medium text-cyan-300/90">Takeaway: </span>
                        {item.takeaway}
                      </p>

                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-slate-500">
                        {tags.map((tag, idx) => (
                          <React.Fragment key={tag}>
                            {idx > 0 && <span aria-hidden="true">·</span>}
                            <span>{tag}</span>
                          </React.Fragment>
                        ))}
                      </p>
                    </div>

                    {item.link && (
                      <div className="shrink-0">
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={playClickSound}
                          onMouseEnter={playHoverSound}
                          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 text-xs font-medium text-slate-100 whitespace-nowrap transition-colors duration-150 hover:border-cyan-400/50 hover:bg-cyan-400 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 md:h-10 md:w-auto"
                        >
                          <span>{readLinkLabel}</span>
                          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default LibraryModal;
