import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Globe,
  Lock,
  Palette,
  PenLine,
  Search,
  Share2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  GENRES,
  MOOD_TAGS,
  WATCH_TIME_OPTIONS,
  WEATHER_NOTE_OPTIONS,
  fontClassFor,
  type DecorationItem,
  type MemoriesLayout,
  type MemoryItem,
  type MovieBook,
  type PaletteSwatch,
  type WatchTime,
} from '../types';
import {
  MOOD_AXES,
  MOOD_AXIS_META,
  computeDecorationMoodWeights,
  parseSpoilerSegments,
} from '../services/diaryAnalytics';
import {DecorationOverlay} from './DecorationOverlay';
import {DecorationTray, buildKitItems, type QuickKitId} from './DecorationTray';
import {MemoriesSpread} from './MemoriesSpread';
import {ScrapbookCanvas} from './ScrapbookCanvas';
import {StarRating} from './StarRating';
import {TimeCapsuleModal} from './TimeCapsuleModal';

interface BookModalProps {
  book: MovieBook;
  allBooks: MovieBook[];
  canEdit: boolean;
  onClose: () => void;
  onSwitchBook: (book: MovieBook) => void;
  onCustomizeBook: (book: MovieBook) => void;
  onSaveEntry: (
    bookId: string,
    updates: {
      ownerName: string;
      title: string;
      year: string;
      genre: string;
      director?: string;
      tmdbId?: number;
      posterUrl: string;
      rating: number;
      opinion: string;
      favoriteQuote: string;
      moodTag: string;
      watchedDate: string;
      watchTime?: WatchTime;
      weatherNote?: string;
      watchedWith: string;
      isPublic: boolean;
    },
  ) => Promise<void>;
  onSaveMemories: (
    bookId: string,
    memories: MemoryItem[],
    layout: MemoriesLayout,
    dominantPalette?: PaletteSwatch[],
  ) => Promise<void>;
  onSaveDecorations: (
    bookId: string,
    decorations: DecorationItem[],
  ) => Promise<void>;
  onDeleteBook: (bookId: string) => Promise<void>;
}

const PAGES = [
  {id: 0, label: 'Index'},
  {id: 1, label: 'Entry'},
  {id: 2, label: 'Memories'},
  {id: 3, label: 'Keepsake'},
] as const;

export function BookModal({
  book,
  allBooks,
  canEdit,
  onClose,
  onSwitchBook,
  onCustomizeBook,
  onSaveEntry,
  onSaveMemories,
  onSaveDecorations,
  onDeleteBook,
}: BookModalProps) {
  const [page, setPage] = useState<number>(1);
  const [flipDir, setFlipDir] = useState<'next' | 'prev'>('next');
  const [flipKey, setFlipKey] = useState(0);

  // Direct decorating right on the Entry / Review page!
  const [decoratingReview, setDecoratingReview] = useState(false);
  const [selectedDecorId, setSelectedDecorId] = useState<string | null>(null);
  const [inkColor, setInkColor] = useState('#9A4E50');

  // Shared decoration draft synced across Entry & Keepsake pages so edits are never lost on flip
  const [decorItems, setDecorItems] = useState<DecorationItem[]>(book.decorations);
  const [decorHistory, setDecorHistory] = useState<DecorationItem[][]>([]);
  const [decorDirty, setDecorDirty] = useState(false);
  const [savingDecor, setSavingDecor] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const reviewCanvasRef = useRef<HTMLDivElement>(null);
  const keepsakeCanvasRef = useRef<HTMLDivElement>(null);

  // Index search across diary
  const [indexSearch, setIndexSearch] = useState('');

  // Editable Entry state
  const [title, setTitle] = useState(book.title);
  const [year, setYear] = useState(book.year);
  const [genre, setGenre] = useState(book.genre);
  const [director, setDirector] = useState(book.director || '');
  const [rating, setRating] = useState(book.rating);
  const [opinion, setOpinion] = useState(book.opinion);
  const [favoriteQuote, setFavoriteQuote] = useState(book.favoriteQuote);
  const [moodTag, setMoodTag] = useState(book.moodTag);
  const [watchedDate, setWatchedDate] = useState(book.watchedDate);
  const [watchTime, setWatchTime] = useState<WatchTime>(book.watchTime || 'evening');
  const [weatherNote, setWeatherNote] = useState(book.weatherNote || '');
  const [watchedWith, setWatchedWith] = useState(book.watchedWith);
  const [isPublic, setIsPublic] = useState(book.isPublic);
  const [savingEntry, setSavingEntry] = useState(false);
  const [entryFeedback, setEntryFeedback] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showCapsuleModal, setShowCapsuleModal] = useState(false);
  const opinionRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setTitle(book.title);
    setYear(book.year);
    setGenre(book.genre);
    setDirector(book.director || '');
    setRating(book.rating);
    setOpinion(book.opinion);
    setFavoriteQuote(book.favoriteQuote);
    setMoodTag(book.moodTag);
    setWatchedDate(book.watchedDate);
    setWatchTime(book.watchTime || 'evening');
    setWeatherNote(book.weatherNote || '');
    setWatchedWith(book.watchedWith);
    setIsPublic(book.isPublic);
    setDecorItems(book.decorations);
    setDecorHistory([]);
    setDecorDirty(false);
    setSelectedDecorId(null);
    setEntryFeedback('');
    setConfirmDelete(false);
  }, [book.id]);

  const updateDecorItems = useCallback(
    (next: DecorationItem[], recordUndo = false) => {
      if (recordUndo) {
        setDecorHistory((prev) => [...prev.slice(-14), decorItems]);
      }
      setDecorItems(next);
      setDecorDirty(true);
    },
    [decorItems],
  );

  const handleDecorOverlayChange = useCallback((next: DecorationItem[]) => {
    setDecorItems(next);
    setDecorDirty(true);
  }, []);

  function getVisibleCenterY(canvasEl: HTMLDivElement | null): number {
    const scrollEl = scrollContainerRef.current;
    if (!canvasEl || !scrollEl) return 50;
    const canvasRect = canvasEl.getBoundingClientRect();
    const scrollRect = scrollEl.getBoundingClientRect();
    if (canvasRect.height <= 0) return 50;

    // Visible portion of the canvas inside the right book pane
    const visibleTop = Math.max(scrollRect.top, canvasRect.top);
    const visibleBottom = Math.min(scrollRect.bottom, canvasRect.bottom);
    if (visibleBottom <= visibleTop) return 50;

    const visibleMidY = (visibleTop + visibleBottom) / 2;
    const pct = ((visibleMidY - canvasRect.top) / canvasRect.height) * 100;
    return Math.max(14, Math.min(86, pct));
  }

  function handleUndoDecor() {
    if (decorHistory.length === 0) return;
    const prev = decorHistory[decorHistory.length - 1];
    setDecorHistory((h) => h.slice(0, -1));
    setDecorItems(prev);
    setSelectedDecorId(null);
    setDecorDirty(true);
  }

  function handleAddReviewDecor(
    item: Omit<DecorationItem, 'id' | 'x' | 'y' | 'rotation' | 'scale'>,
  ) {
    if (decorItems.length >= 30) return;
    // Always land right in the center of the currently visible area
    const targetCanvas = page === 3 ? keepsakeCanvasRef.current : reviewCanvasRef.current;
    const centerY = getVisibleCenterY(targetCanvas);
    const offsetX = ((decorItems.length % 5) - 2) * 2.2;
    const offsetY = (decorItems.length % 2 === 0 ? 0 : -2.2);
    const newItem: DecorationItem = {
      ...item,
      id: `dec-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      x: Math.max(12, Math.min(88, 50 + offsetX)),
      y: Math.max(12, Math.min(88, centerY + offsetY)),
      rotation: ((decorItems.length % 5) - 2) * 4,
      scale: 1,
    };
    updateDecorItems([...decorItems, newItem], true);
    setSelectedDecorId(newItem.id);
  }

  function handleApplyReviewKit(kitId: QuickKitId) {
    const kit = buildKitItems(kitId);
    updateDecorItems([...decorItems, ...kit].slice(0, 30), true);
    setSelectedDecorId(null);
  }

  async function handleSaveDecor() {
    setSavingDecor(true);
    try {
      await onSaveDecorations(book.id, decorItems);
      setDecorDirty(false);
    } finally {
      setSavingDecor(false);
    }
  }

  function goToPage(target: number) {
    const clamped = Math.max(0, Math.min(PAGES.length - 1, target));
    if (clamped === page) return;
    setFlipDir(clamped > page ? 'next' : 'prev');
    setFlipKey((k) => k + 1);
    setPage(clamped);
    setSelectedDecorId(null);
  }

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      if (e.key === 'Escape') {
        onClose();
      } else if (
        activeTag !== 'input' &&
        activeTag !== 'textarea' &&
        activeTag !== 'select'
      ) {
        if (e.key === 'ArrowRight') goToPage(page + 1);
        if (e.key === 'ArrowLeft') goToPage(page - 1);
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const indexResults = useMemo(() => {
    const q = indexSearch.trim().toLowerCase();
    if (!q) return allBooks;
    return allBooks.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.genre.toLowerCase().includes(q) ||
        b.moodTag.toLowerCase().includes(q) ||
        b.year.toLowerCase().includes(q),
    );
  }, [allBooks, indexSearch]);

  async function handleSaveEntrySubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavingEntry(true);
    setEntryFeedback('');
    try {
      await onSaveEntry(book.id, {
        ownerName: book.ownerName,
        title: title.trim() || book.title,
        year: year.trim(),
        genre,
        director: director.trim(),
        ...(book.tmdbId !== undefined ? {tmdbId: book.tmdbId} : {}),
        posterUrl: book.posterUrl,
        rating,
        opinion,
        favoriteQuote,
        moodTag,
        watchedDate,
        watchTime,
        weatherNote: weatherNote.trim(),
        watchedWith,
        isPublic,
      });
      if (decorDirty) {
        await onSaveDecorations(book.id, decorItems);
        setDecorDirty(false);
      }
      setEntryFeedback('Saved review & decorations.');
    } catch (err) {
      setEntryFeedback(
        err instanceof Error ? err.message : 'Could not save entry.',
      );
    } finally {
      setSavingEntry(false);
    }
  }

  const fontClass = fontClassFor(book.titleFont);
  const liveMoodWeights = useMemo(
    () => computeDecorationMoodWeights(decorItems, moodTag),
    [decorItems, moodTag],
  );
  const showDecorSidebar =
    canEdit && ((page === 1 && decoratingReview) || page === 3);

  function insertSpoilerTag() {
    const el = opinionRef.current;
    if (!el) {
      setOpinion((prev) => `${prev}${prev ? '\n\n' : ''}[spoiler]Write a plot twist here[/spoiler]`);
      return;
    }
    const start = el.selectionStart ?? opinion.length;
    const end = el.selectionEnd ?? opinion.length;
    const selected = opinion.slice(start, end).trim() || 'Write a plot twist here';
    const next = `${opinion.slice(0, start)}[spoiler]${selected}[/spoiler]${opinion.slice(end)}`;
    setOpinion(next);
    window.requestAnimationFrame(() => el.focus());
  }

  return (
    <div
      className="fixed inset-0 z-40 bg-[#2F2520]/62 flex items-center justify-center p-2 sm:p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`Movie diary book: ${book.title}`}
      onClick={onClose}
    >
      <div
        className={`book-stage relative w-full ${
          showDecorSidebar ? 'max-w-6xl h-[93vh] sm:h-[90vh]' : 'max-w-5xl max-h-[94vh]'
        } flex flex-col animate-book-open`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hardcover Book Binding Shell */}
        <div
          style={{backgroundColor: book.coverColor}}
          className="rounded-2xl p-2 sm:p-3 shadow-[0_28px_70px_-18px_rgba(31,24,21,0.58)] flex flex-col flex-1 min-h-0 overflow-hidden"
        >
          {/* Top Book Ribbon Bar */}
          <div className="flex items-center justify-between gap-2 px-2 pb-2.5 shrink-0">
            <div className="flex items-center gap-1 overflow-x-auto">
              {PAGES.map((p) => {
                const active = page === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => goToPage(p.id)}
                    className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FFFDF9] text-[#2F2520] shadow-xs'
                        : 'text-white/90 hover:bg-black/15'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowCapsuleModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg bg-[#FFFDF9]/92 hover:bg-[#FFFDF9] text-[#2F2520] text-xs font-medium cursor-pointer"
                title="Share spoiler-safe time capsule link"
              >
                <Share2 className="w-3.5 h-3.5 text-[#4B664D]" />
                <span className="hidden sm:inline">Capsule</span>
              </button>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => onCustomizeBook(book)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg bg-[#FFFDF9]/92 hover:bg-[#FFFDF9] text-[#2F2520] text-xs font-medium cursor-pointer"
                >
                  <Palette className="w-3.5 h-3.5 text-[#9A4E50]" />
                  <span className="hidden sm:inline">Book Cover</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close book"
                className="w-9 h-9 rounded-lg bg-black/18 hover:bg-black/28 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Split Workspace: Small Left Decoration Sidebar + Large Right Open Book */}
          <div
            className={`relative flex-1 min-h-0 flex flex-row rounded-xl border border-[#D8C9B7] overflow-hidden shadow-inner paper-texture-${book.pageTexture}`}
          >
            {/* LEFT PANEL: Stationary Decoration Sidebar */}
            {showDecorSidebar && (
              <div className="w-[98px] sm:w-[216px] lg:w-[252px] shrink-0 h-full min-h-0 overflow-hidden">
                <DecorationTray
                  itemCount={decorItems.length}
                  inkColor={inkColor}
                  canUndo={decorHistory.length > 0}
                  dirty={decorDirty}
                  saving={savingDecor}
                  onChangeInkColor={(color) => {
                    setInkColor(color);
                    if (selectedDecorId) {
                      updateDecorItems(
                        decorItems.map((i) =>
                          i.id === selectedDecorId ? {...i, color} : i,
                        ),
                        true,
                      );
                    }
                  }}
                  onAddItem={handleAddReviewDecor}
                  onApplyKit={handleApplyReviewKit}
                  onUndo={handleUndoDecor}
                  onClearAll={() => {
                    updateDecorItems([], true);
                    setSelectedDecorId(null);
                  }}
                  onSave={handleSaveDecor}
                />
              </div>
            )}

            {/* RIGHT PANEL: Majority-Width Scrollable Open Book */}
            <div
              ref={scrollContainerRef}
              className="relative flex-1 min-w-0 h-full overflow-y-auto overscroll-contain"
            >
              {/* Compact Write / Decorate Switch on Entry Page */}
              {canEdit && page === 1 && (
                <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-6 py-2 bg-[#FFFDF9]/95 border-b border-[#E2D6C7]/80">
                  <div className="inline-flex p-1 rounded-xl bg-[#F2EAE0] gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setDecoratingReview(false);
                        setSelectedDecorId(null);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 min-h-[30px] rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        !decoratingReview
                          ? 'bg-[#FFFDF9] text-[#2F2520] shadow-xs'
                          : 'text-[#6B5B53] hover:text-[#2F2520]'
                      }`}
                    >
                      <PenLine className="w-3.5 h-3.5" />
                      <span>Write</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDecoratingReview(true)}
                      className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 min-h-[30px] rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        decoratingReview
                          ? 'bg-[#FFFDF9] text-[#9A4E50] shadow-xs'
                          : 'text-[#6B5B53] hover:text-[#2F2520]'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Decorate</span>
                      {decorItems.length > 0 && (
                        <span className="text-[10px] opacity-75 tabular-nums">
                          ({decorItems.length})
                        </span>
                      )}
                    </button>
                  </div>

                  {decorDirty && (
                    <button
                      type="button"
                      disabled={savingDecor}
                      onClick={handleSaveDecor}
                      className="px-3 py-1 min-h-[30px] rounded-xl bg-[#4B664D] hover:bg-[#3C533E] text-white text-xs font-medium cursor-pointer"
                    >
                      {savingDecor ? 'Saving...' : 'Save'}
                    </button>
                  )}
                </div>
              )}

              <div
                key={`${book.id}-${page}-${flipKey}`}
                className={`p-3 sm:p-6 ${
                  flipDir === 'next' ? 'animate-page-next' : 'animate-page-prev'
                }`}
              >
              {/* PAGE 0: INDEX & DIARY SEARCH */}
              {page === 0 && (
                <div className="grid grid-cols-1 md:grid-cols-[1fr_1.3fr] gap-8">
                  <div className="space-y-4">
                    <h2 className={`${fontClass} text-3xl sm:text-4xl font-semibold text-[#2F2520]`}>
                      Index
                    </h2>
                    <p className="text-sm text-[#6B5B53] leading-relaxed">
                      Jump to a chapter inside <strong>{book.title}</strong>, or search any movie on this shelf by title, genre, or mood.
                    </p>
                    <div className="pt-2 space-y-2 border-t border-[#E2D6C7]">
                      {PAGES.slice(1).map((p, idx) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => goToPage(p.id)}
                          className="w-full py-2 flex items-center justify-between text-left border-b border-dotted border-[#D6C7B5] hover:text-[#9A4E50] cursor-pointer text-sm"
                        >
                          <span className="font-medium">
                            0{idx + 1}. {p.label}
                          </span>
                          <span className="text-xs text-[#6B5B53]">Open page</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="relative">
                      <Search className="w-4 h-4 text-[#6B5B53] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={indexSearch}
                        onChange={(e) => setIndexSearch(e.target.value)}
                        placeholder="Search diary by movie name, genre, or mood..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFDF9]/90 border border-[#E2D6C7] text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
                      />
                    </div>

                    <ul className="max-h-[300px] overflow-y-auto divide-y divide-[#E2D6C7]/70">
                      {indexResults.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onSwitchBook(item);
                              goToPage(1);
                            }}
                            className={`w-full py-2.5 px-2 flex items-center justify-between gap-3 text-left rounded-lg hover:bg-[#2F2520]/5 cursor-pointer ${
                              item.id === book.id ? 'bg-[#F5E6E4]/60' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className="w-3 h-7 rounded-[2px] shrink-0"
                                style={{backgroundColor: item.spineColor}}
                              />
                              <div className="min-w-0">
                                <div className="text-sm font-medium text-[#2F2520] truncate">
                                  {item.title}
                                </div>
                                <div className="text-xs text-[#6B5B53]">
                                  {item.genre} · {item.moodTag || 'Diary'} · {item.year}
                                </div>
                              </div>
                            </div>
                            <span className="text-xs font-medium text-[#6B5B53] tabular-nums shrink-0">
                              {item.rating.toFixed(1)}★
                            </span>
                          </button>
                        </li>
                      ))}
                      {indexResults.length === 0 && (
                        <li className="py-8 text-center text-sm text-[#6B5B53]">
                          No movies match &ldquo;{indexSearch}&rdquo;.
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              )}

              {/* PAGE 1: SCREENING ENTRY — WITH DIRECT ONE-CLICK DECORATING */}
              {page === 1 && (
                <div className="space-y-4">
                  {/* Decorated Review Spread with Live Draggable Overlay */}
                  <div ref={reviewCanvasRef} className="relative rounded-xl p-3 sm:p-5">
                    {/* Subtle center book gutter crease on desktop */}
                    <div
                      aria-hidden="true"
                      className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 book-gutter z-0"
                    />

                    <form
                      onSubmit={handleSaveEntrySubmit}
                      className="relative grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12"
                    >
                      {/* Left Page: Poster, Title, Rating & Facts */}
                      <div className="space-y-5">
                        <div className={`flex items-start gap-3 sm:gap-4 ${showDecorSidebar ? 'flex-col sm:flex-row' : ''}`}>
                          {book.posterUrl ? (
                            <div className="w-24 sm:w-32 shrink-0 polaroid-frame -rotate-1">
                              <img
                                src={book.posterUrl}
                                alt={book.title}
                                referrerPolicy="no-referrer"
                                className="w-full aspect-[3/4] object-cover"
                              />
                            </div>
                          ) : (
                            <div
                              className="w-28 h-36 rounded-lg shrink-0 flex items-center justify-center p-2 text-center text-xs"
                              style={{
                                backgroundColor: book.spineColor,
                                color: book.accentColor,
                              }}
                            >
                              {book.title}
                            </div>
                          )}

                          <div className="flex-1 min-w-0 space-y-2">
                            {canEdit ? (
                              <input
                                type="text"
                                maxLength={120}
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className={`${fontClass} w-full text-2xl sm:text-3xl font-semibold text-[#2F2520] bg-transparent border-b border-transparent hover:border-[#D6C7B5] focus:border-[#9A4E50] focus:outline-none`}
                              />
                            ) : (
                              <h2 className={`${fontClass} text-2xl sm:text-3xl font-semibold text-[#2F2520]`}>
                                {book.title}
                              </h2>
                            )}

                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B5B53]">
                              {canEdit ? (
                                <>
                                  <select
                                    aria-label="Genre"
                                    value={genre}
                                    onChange={(e) => setGenre(e.target.value)}
                                    className="bg-transparent border-b border-[#D6C7B5] py-0.5 text-[#2F2520]"
                                  >
                                    {GENRES.map((g) => (
                                      <option key={g} value={g}>
                                        {g}
                                      </option>
                                    ))}
                                  </select>
                                  <span aria-hidden="true">·</span>
                                  <input
                                    type="text"
                                    aria-label="Year"
                                    maxLength={10}
                                    value={year}
                                    onChange={(e) => setYear(e.target.value)}
                                    className="w-14 bg-transparent border-b border-[#D6C7B5] py-0.5 tabular-nums text-[#2F2520]"
                                  />
                                </>
                              ) : (
                                <span>
                                  {book.genre} · {book.year}
                                </span>
                              )}
                            </div>

                            <div className="pt-1">
                              <StarRating
                                value={rating}
                                onChange={canEdit ? setRating : undefined}
                                size="md"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E2D6C7]">
                          <div>
                            <label className="block text-[11px] font-medium text-[#6B5B53] mb-1">
                              Date Watched
                            </label>
                            {canEdit ? (
                              <input
                                type="date"
                                value={watchedDate}
                                onChange={(e) => setWatchedDate(e.target.value)}
                                className="w-full px-2.5 py-2 rounded-lg bg-[#FFFDF9]/85 border border-[#E2D6C7] text-xs text-[#2F2520]"
                              />
                            ) : (
                              <p className="text-sm text-[#2F2520]">
                                {book.watchedDate || 'Undated'}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-[#6B5B53] mb-1">
                              Mood Tag
                            </label>
                            {canEdit ? (
                              <select
                                value={moodTag}
                                onChange={(e) => setMoodTag(e.target.value)}
                                className="w-full px-2.5 py-2 rounded-lg bg-[#FFFDF9]/85 border border-[#E2D6C7] text-xs text-[#2F2520]"
                              >
                                {MOOD_TAGS.map((m) => (
                                  <option key={m} value={m}>
                                    {m}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <p className="text-sm text-[#2F2520]">
                                {book.moodTag || '—'}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-[#6B5B53] mb-1">
                              Director
                            </label>
                            {canEdit ? (
                              <input
                                type="text"
                                maxLength={80}
                                value={director}
                                onChange={(e) => setDirector(e.target.value)}
                                placeholder="e.g. C. Sciamma"
                                className="w-full px-2.5 py-2 rounded-lg bg-[#FFFDF9]/85 border border-[#E2D6C7] text-xs text-[#2F2520]"
                              />
                            ) : (
                              <p className="text-sm text-[#2F2520]">
                                {book.director || '—'}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-[#6B5B53] mb-1">
                              Time of Day
                            </label>
                            {canEdit ? (
                              <select
                                value={watchTime}
                                onChange={(e) => setWatchTime(e.target.value as WatchTime)}
                                className="w-full px-2.5 py-2 rounded-lg bg-[#FFFDF9]/85 border border-[#E2D6C7] text-xs text-[#2F2520]"
                              >
                                {WATCH_TIME_OPTIONS.map((opt) => (
                                  <option key={opt.id} value={opt.id}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <p className="text-sm text-[#2F2520]">
                                {WATCH_TIME_OPTIONS.find((w) => w.id === book.watchTime)?.label || 'Evening'}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-[#6B5B53] mb-1">
                              Atmosphere / Weather
                            </label>
                            {canEdit ? (
                              <select
                                value={weatherNote}
                                onChange={(e) => setWeatherNote(e.target.value)}
                                className="w-full px-2.5 py-2 rounded-lg bg-[#FFFDF9]/85 border border-[#E2D6C7] text-xs text-[#2F2520]"
                              >
                                <option value="">None</option>
                                {WEATHER_NOTE_OPTIONS.map((w) => (
                                  <option key={w} value={w}>
                                    {w}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <p className="text-sm text-[#2F2520]">
                                {book.weatherNote || '—'}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-[#6B5B53] mb-1">
                              Watched With
                            </label>
                            {canEdit ? (
                              <input
                                type="text"
                                maxLength={100}
                                value={watchedWith}
                                onChange={(e) => setWatchedWith(e.target.value)}
                                placeholder="By myself, friends..."
                                className="w-full px-2.5 py-2 rounded-lg bg-[#FFFDF9]/85 border border-[#E2D6C7] text-xs text-[#2F2520]"
                              />
                            ) : (
                              <p className="text-sm text-[#2F2520]">
                                {book.watchedWith || 'Solo screening'}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Live Sticker-to-Mood Profile */}
                        <div className="pt-2.5 border-t border-[#E2D6C7]/80 space-y-2">
                          <div className="flex items-center justify-between text-[11px] text-[#6B5B53]">
                            <span className="font-medium text-[#2F2520]">Sticker mood weights</span>
                            <span className="tabular-nums">{decorItems.length} placed</span>
                          </div>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                            {MOOD_AXES.map((axis) => (
                              <div key={axis} className="space-y-0.5">
                                <div className="flex items-center justify-between text-[10px] text-[#6B5B53] tabular-nums">
                                  <span>{MOOD_AXIS_META[axis].label}</span>
                                  <span>{Math.round(liveMoodWeights[axis] * 100)}%</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-[#E2D6C7]/60 overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all duration-200"
                                    style={{
                                      width: `${Math.round(liveMoodWeights[axis] * 100)}%`,
                                      backgroundColor: MOOD_AXIS_META[axis].color,
                                    }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {canEdit && (
                          <div className="flex items-center justify-between pt-2 border-t border-[#E2D6C7]">
                            <button
                              type="button"
                              onClick={() => setIsPublic((p) => !p)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F2520] cursor-pointer"
                            >
                              {isPublic ? (
                                <>
                                  <Globe className="w-4 h-4 text-[#4B664D]" />
                                  Public on my shelf
                                </>
                              ) : (
                                <>
                                  <Lock className="w-4 h-4 text-[#9A4E50]" />
                                  Private journal
                                </>
                              )}
                            </button>

                            {!confirmDelete ? (
                              <button
                                type="button"
                                onClick={() => setConfirmDelete(true)}
                                className="inline-flex items-center gap-1 text-xs text-[#6B5B53] hover:text-[#8A2E32] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            ) : (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await onDeleteBook(book.id);
                                    onClose();
                                  }}
                                  className="text-xs font-semibold text-[#8A2E32] hover:underline cursor-pointer"
                                >
                                  Confirm delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDelete(false)}
                                  className="text-xs text-[#6B5B53] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Right Page: Opinion & Favorite Quote */}
                      <div className="space-y-5 flex flex-col">
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <label className="block text-xs font-semibold text-[#2F2520]">
                              My thoughts &amp; how it made me feel
                            </label>
                            {canEdit && (
                              <button
                                type="button"
                                onClick={insertSpoilerTag}
                                className="text-[11px] font-medium text-[#9A4E50] hover:underline cursor-pointer whitespace-nowrap"
                              >
                                + Mark spoiler
                              </button>
                            )}
                          </div>
                          {canEdit ? (
                            <textarea
                              ref={opinionRef}
                              rows={7}
                              maxLength={4000}
                              value={opinion}
                              onChange={(e) => setOpinion(e.target.value)}
                              placeholder="Write your feelings... wrap twists in [spoiler]...[/spoiler] so shared Time Capsule links keep them hidden."
                              className="w-full px-3 py-2.5 rounded-xl bg-[#FFFDF9]/75 border border-[#E2D6C7] text-sm text-[#2F2520] leading-relaxed focus:outline-none focus:border-[#9A4E50]"
                            />
                          ) : (
                            <div className="space-y-2.5 text-sm text-[#2F2520] leading-relaxed">
                              {parseSpoilerSegments(book.opinion).map((seg, i) => (
                                <p key={i} className="whitespace-pre-line">
                                  {seg.isSpoiler ? (
                                    <span className="italic text-[#6B5B53]">
                                      [Spoiler hidden — open Capsule to unlock]
                                    </span>
                                  ) : (
                                    seg.text
                                  )}
                                </p>
                              ))}
                              {!book.opinion && <p>No written reflection yet.</p>}
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#2F2520] mb-1.5">
                            Favorite quote
                          </label>
                          {canEdit ? (
                            <textarea
                              rows={2}
                              maxLength={500}
                              value={favoriteQuote}
                              onChange={(e) => setFavoriteQuote(e.target.value)}
                              placeholder="A line that stayed with you..."
                              className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9]/75 border border-[#E2D6C7] book-font-caveat text-2xl text-[#2F2520] leading-snug focus:outline-none focus:border-[#9A4E50]"
                            />
                          ) : (
                            <blockquote className="book-font-caveat text-2xl text-[#6B5B53] leading-snug">
                              {book.favoriteQuote ? `“${book.favoriteQuote}”` : '—'}
                            </blockquote>
                          )}
                        </div>

                        {canEdit && (
                          <div className="flex items-center justify-between gap-3 pt-2">
                            <span className="text-xs text-[#4B664D]">{entryFeedback}</span>
                            <button
                              type="submit"
                              disabled={savingEntry}
                              className="px-5 py-2.5 min-h-[40px] rounded-xl bg-[#9A4E50] hover:bg-[#833F41] disabled:opacity-60 text-white text-xs font-medium cursor-pointer"
                            >
                              {savingEntry ? 'Saving...' : 'Save Review'}
                            </button>
                          </div>
                        )}
                      </div>
                    </form>

                    {/* Live Stickers, Washi Tape, Doodles & Notes right on the Review! */}
                    <DecorationOverlay
                      items={decorItems}
                      interactive={canEdit && decoratingReview}
                      selectedId={selectedDecorId}
                      onSelect={setSelectedDecorId}
                      onChange={handleDecorOverlayChange}
                    />
                  </div>
                </div>
              )}

              {/* PAGE 2: MEMORIES (PHOTOS, SCREENSHOTS, TITLE CARDS) */}
              {page === 2 && (
                <div className="space-y-4">
                  <div>
                    <h2 className="book-font-fraunces text-2xl font-semibold text-[#2F2520]">
                      Memories &amp; Screenshots
                    </h2>
                    <p className="text-xs text-[#6B5B53]">
                      Save your own photos, favorite movie scenes, opening title cards, and poster keepsakes.
                    </p>
                  </div>
                  <MemoriesSpread
                    bookId={book.id}
                    posterUrl={book.posterUrl}
                    movieTitle={book.title}
                    memories={book.memories}
                    layout={book.memoriesLayout}
                    dominantPalette={book.dominantPalette}
                    canEdit={canEdit}
                    onSave={(nextMemories, nextLayout, nextPalette) =>
                      onSaveMemories(book.id, nextMemories, nextLayout, nextPalette)
                    }
                  />
                </div>
              )}

              {/* PAGE 3: FULL KEEPSAKE CANVAS */}
              {page === 3 && (
                <div className="space-y-4">
                  <div>
                    <h2 className="book-font-fraunces text-2xl font-semibold text-[#2F2520]">
                      Keepsake Page
                    </h2>
                    <p className="text-xs text-[#6B5B53]">
                      Arrange the same stickers, washi tape, doodles, and notes around your movie poster &amp; quote.
                    </p>
                  </div>
                  <ScrapbookCanvas
                    book={book}
                    items={decorItems}
                    canEdit={canEdit}
                    selectedId={selectedDecorId}
                    onSelect={setSelectedDecorId}
                    onChangeItems={handleDecorOverlayChange}
                    canvasRef={keepsakeCanvasRef}
                  />
                </div>
              )}
              </div>
            </div>
          </div>

          {/* Bottom Page-Flip Controls */}
          <div className="flex items-center justify-between px-2 pt-2.5 shrink-0">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => goToPage(page - 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-black/15 hover:bg-black/25 disabled:opacity-35 text-white text-xs font-medium cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Page
            </button>

            <span className="text-xs text-white/90 font-medium tabular-nums">
              {PAGES[page].label} · {page + 1} / {PAGES.length}
            </span>

            <button
              type="button"
              disabled={page === PAGES.length - 1}
              onClick={() => goToPage(page + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-black/15 hover:bg-black/25 disabled:opacity-35 text-white text-xs font-medium cursor-pointer disabled:cursor-not-allowed"
            >
              Next Page
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      {showCapsuleModal && (
        <TimeCapsuleModal
          book={{
            ...book,
            title: title.trim() || book.title,
            year: year.trim(),
            genre,
            director: director.trim() || undefined,
            rating,
            opinion,
            favoriteQuote,
            moodTag,
            watchedDate,
            watchTime,
            weatherNote: weatherNote.trim() || undefined,
            decorations: decorItems,
            moodWeights: liveMoodWeights,
          }}
          onClose={() => setShowCapsuleModal(false)}
        />
      )}
    </div>
  );
}
