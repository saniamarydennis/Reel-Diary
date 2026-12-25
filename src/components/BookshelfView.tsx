import {useMemo, useState} from 'react';
import {
  ArrowLeft,
  BookOpen,
  BookPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Library,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  GENRES,
  SHELF_DECOR_OPTIONS,
  SHELF_WOOD_OPTIONS,
  type MovieBook,
  type ShelfDecorId,
  type ShelfWood,
  type UserProfile,
} from '../types';
import {BookCoverCard, BookSpine} from './BookSpineAndCover';
import {FairyLightsStrand, ShelfDecorItem} from './ShelfDecorItems';
import {
  PALETTE_FILTER_PRESETS,
  bookPaletteForFilter,
  matchesPalettePreset,
} from '../services/diaryAnalytics';

interface BookshelfViewProps {
  books: MovieBook[];
  profile: UserProfile;
  isOwner: boolean;
  loading?: boolean;
  onOpenBook: (book: MovieBook) => void;
  onCustomizeBook?: (book: MovieBook) => void;
  onAddMovie?: () => void;
  onSeedStarterBooks?: () => Promise<void>;
  onUpdateShelf?: (wood: ShelfWood, decor: ShelfDecorId[]) => void;
  onBackFromFriend?: () => void;
}

type SortKey = 'date' | 'rating' | 'title';

const SHELF_THEMES: {
  id: string;
  label: string;
  wood: ShelfWood;
  decor: ShelfDecorId[];
}[] = [
  {
    id: 'sunlit',
    label: 'Sunlit Cream',
    wood: 'whitewash',
    decor: ['fairy-lights', 'wildflowers', 'tea-cup', 'vintage-camera'],
  },
  {
    id: 'sage',
    label: 'Cottage Sage',
    wood: 'sage-painted',
    decor: ['trailing-ivy', 'potted-fern', 'candle', 'sleepy-cat'],
  },
  {
    id: 'study',
    label: 'Cozy Study',
    wood: 'warm-walnut',
    decor: ['fairy-lights', 'vinyl-stack', 'tea-cup', 'candle'],
  },
  {
    id: 'cinema',
    label: 'Rosewood',
    wood: 'rosewood',
    decor: ['fairy-lights', 'vintage-camera', 'wildflowers', 'sleepy-cat'],
  },
];

function chunkBooks<T>(items: T[], size: number): T[][] {
  if (items.length === 0) return [];
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

export function BookshelfView({
  books,
  profile,
  isOwner,
  loading,
  onOpenBook,
  onCustomizeBook,
  onAddMovie,
  onSeedStarterBooks,
  onUpdateShelf,
  onBackFromFriend,
}: BookshelfViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('All');
  const [palettePreset, setPalettePreset] = useState('all');
  const [sortBy, setSortBy] = useState<SortKey>('date');
  const [viewMode, setViewMode] = useState<'spines' | 'covers'>('spines');
  const [showStyler, setShowStyler] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = books.filter((b) => {
      if (genreFilter !== 'All' && b.genre !== genreFilter) return false;
      if (!matchesPalettePreset(b, palettePreset)) return false;
      if (!q) return true;
      const paletteText = bookPaletteForFilter(b)
        .map((s) => `${s.family} ${s.hex}`)
        .join(' ')
        .toLowerCase();
      return (
        b.title.toLowerCase().includes(q) ||
        b.genre.toLowerCase().includes(q) ||
        b.moodTag.toLowerCase().includes(q) ||
        b.year.toLowerCase().includes(q) ||
        (b.director || '').toLowerCase().includes(q) ||
        (b.weatherNote || '').toLowerCase().includes(q) ||
        (b.watchTime || '').toLowerCase().includes(q) ||
        paletteText.includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return (b.watchedDate || '').localeCompare(a.watchedDate || '');
    });
  }, [books, searchQuery, genreFilter, palettePreset, sortBy]);

  const availableGenres = useMemo(() => {
    const used = new Set(books.map((b) => b.genre));
    return ['All', ...GENRES.filter((g) => used.has(g))];
  }, [books]);

  const averageRating = useMemo(() => {
    if (books.length === 0) return 0;
    const sum = books.reduce((acc, b) => acc + (Number(b.rating) || 0), 0);
    return Math.round((sum / books.length) * 10) / 10;
  }, [books]);

  const activeDecorItems: ShelfDecorId[] = profile.shelfDecor.filter(
    (d) => d !== 'fairy-lights',
  );
  const hasFairyLights = profile.shelfDecor.includes('fairy-lights');

  const spineRows = chunkBooks(filteredBooks, 7);
  const coverRows = chunkBooks(filteredBooks, 4);

  function toggleDecor(decorId: ShelfDecorId) {
    if (!onUpdateShelf) return;
    const exists = profile.shelfDecor.includes(decorId);
    const next = exists
      ? profile.shelfDecor.filter((id) => id !== decorId)
      : [...profile.shelfDecor, decorId].slice(0, 12);
    onUpdateShelf(profile.shelfWood, next);
  }

  function moveDecorItem(decorId: ShelfDecorId, dir: -1 | 1) {
    if (!onUpdateShelf) return;
    const others = activeDecorItems.filter((id) => id !== decorId);
    const idx = activeDecorItems.indexOf(decorId);
    const nextIdx = Math.max(0, Math.min(others.length, idx + dir));
    const reordered = [...activeDecorItems];
    reordered.splice(idx, 1);
    reordered.splice(nextIdx, 0, decorId);
    onUpdateShelf(
      profile.shelfWood,
      hasFairyLights ? ['fairy-lights', ...reordered] : reordered,
    );
  }

  async function handleSeed() {
    if (!onSeedStarterBooks) return;
    setSeeding(true);
    try {
      await onSeedStarterBooks();
    } finally {
      setSeeding(false);
    }
  }

  function renderDecorWithControls(id: ShelfDecorId) {
    const idx = activeDecorItems.indexOf(id);
    return (
      <div key={id} className="relative group/decor shrink-0">
        {showStyler && isOwner && onUpdateShelf && (
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 px-1 py-0.5 rounded-full bg-[#2F2520] text-[#FFFDF9] shadow-md whitespace-nowrap">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => moveDecorItem(id, -1)}
              aria-label={`Move ${id} left`}
              className="p-0.5 rounded-full hover:bg-white/20 disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
            <button
              type="button"
              disabled={idx === activeDecorItems.length - 1}
              onClick={() => moveDecorItem(id, 1)}
              aria-label={`Move ${id} right`}
              className="p-0.5 rounded-full hover:bg-white/20 disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => toggleDecor(id)}
              aria-label={`Remove ${id}`}
              className="p-0.5 rounded-full hover:bg-[#9A4E50] cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
        <ShelfDecorItem id={id} />
      </div>
    );
  }

  // Distribute EVERY active decor item across available rows so nothing silently vanishes!
  function getDecorForRow(rowIndex: number, totalRows: number) {
    if (totalRows <= 1) {
      const split = Math.ceil(activeDecorItems.length / 2);
      return {
        left: activeDecorItems.slice(0, split),
        right: activeDecorItems.slice(split),
      };
    }
    const perRow = Math.ceil(activeDecorItems.length / totalRows);
    const slice = activeDecorItems.slice(rowIndex * perRow, (rowIndex + 1) * perRow);
    const split = Math.ceil(slice.length / 2);
    return {
      left: slice.slice(0, split),
      right: slice.slice(split),
    };
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-9 pb-24 md:pb-14 space-y-6">
      {onBackFromFriend && (
        <button
          type="button"
          onClick={onBackFromFriend}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B5B53] hover:text-[#2F2520] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Discover
        </button>
      )}

      {/* Hero / Shelf Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="book-font-fraunces text-3xl sm:text-4xl font-semibold text-[#2F2520] tracking-tight text-balance">
            {isOwner ? 'Your Movie Bookshelf' : `${profile.displayName}’s Shelf`}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#6B5B53] tabular-nums">
            <span>
              {books.length} {books.length === 1 ? 'book' : 'books'}
            </span>
            {books.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Avg rating {averageRating.toFixed(1)}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>
              {SHELF_WOOD_OPTIONS.find((w) => w.id === profile.shelfWood)?.label ||
                'Honey Oak'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isOwner && onUpdateShelf && (
            <button
              type="button"
              onClick={() => setShowStyler((s) => !s)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                showStyler
                  ? 'bg-[#9A4E50] border-[#9A4E50] text-white'
                  : 'bg-[#FFFDF9] border-[#E2D6C7] text-[#2F2520] hover:border-[#C98A8B]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{showStyler ? 'Done Decorating' : 'Decorate Shelf'}</span>
            </button>
          )}
          <div className="inline-flex p-1 rounded-xl bg-[#F2EAE0] border border-[#E2D6C7]/70">
            <button
              type="button"
              onClick={() => setViewMode('spines')}
              aria-label="Spine view"
              title="Spine view"
              className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-colors ${
                viewMode === 'spines'
                  ? 'bg-[#FFFDF9] text-[#2F2520] shadow-xs'
                  : 'text-[#6B5B53] hover:text-[#2F2520]'
              }`}
            >
              <Library className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Spines</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('covers')}
              aria-label="Cover view"
              title="Cover view"
              className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-colors ${
                viewMode === 'covers'
                  ? 'bg-[#FFFDF9] text-[#2F2520] shadow-xs'
                  : 'text-[#6B5B53] hover:text-[#2F2520]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Covers</span>
            </button>
          </div>
        </div>
      </div>

      {/* Upgraded Visual Shelf Decorator Panel */}
      {showStyler && isOwner && onUpdateShelf && (
        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-5 space-y-5 shadow-[0_12px_28px_-16px_rgba(47,37,32,0.18)]">
          {/* One-Click Shelf Theme Presets */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-xs font-semibold text-[#2F2520]">
                One-Click Shelf Themes
              </h2>
              {profile.shelfDecor.length > 0 && (
                <button
                  type="button"
                  onClick={() => onUpdateShelf(profile.shelfWood, [])}
                  className="text-xs text-[#6B5B53] hover:text-[#8A2E32] cursor-pointer"
                >
                  Clear items
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {SHELF_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onUpdateShelf(theme.wood, theme.decor)}
                  className="p-2.5 rounded-xl border border-[#E2D6C7] bg-[#FAF5EC] hover:border-[#9A4E50] text-left transition-colors cursor-pointer space-y-2"
                >
                  <div
                    className={`h-4 rounded-sm shelf-wood-${theme.wood}`}
                    aria-hidden="true"
                  />
                  <div className="flex items-center gap-1 text-xs font-semibold text-[#2F2520]">
                    <Sparkles className="w-3.5 h-3.5 text-[#9A4E50] shrink-0" />
                    <span className="truncate">{theme.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Wood Finish with Real Grain Swatches */}
          <div>
            <h2 className="text-xs font-semibold text-[#2F2520] mb-2.5">
              Wood Finish
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {SHELF_WOOD_OPTIONS.map((w) => {
                const active = profile.shelfWood === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onUpdateShelf(w.id, profile.shelfDecor)}
                    className={`p-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer space-y-1.5 text-left ${
                      active
                        ? 'border-[#9A4E50] bg-[#F5E6E4]/65 text-[#2F2520]'
                        : 'border-[#E2D6C7] bg-[#FAF5EC] text-[#6B5B53] hover:border-[#C98A8B]'
                    }`}
                  >
                    <div
                      className={`h-5 w-full rounded-sm shelf-wood-${w.id}`}
                      aria-hidden="true"
                    />
                    <span className="flex items-center justify-between gap-1">
                      <span className="truncate">{w.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-[#9A4E50] shrink-0" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visual Thumbnail Picker for Every Shelf Item */}
          <div>
            <h2 className="text-xs font-semibold text-[#2F2520] mb-2.5">
              Tap Items to Place or Remove ({profile.shelfDecor.length} placed)
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {SHELF_DECOR_OPTIONS.map((item) => {
                const active = profile.shelfDecor.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleDecor(item.id)}
                    className={`relative flex flex-col items-center justify-between gap-1.5 p-2.5 rounded-xl border transition-colors cursor-pointer min-h-[96px] ${
                      active
                        ? 'border-[#4B664D] bg-[#E7EEE6] text-[#2F2520]'
                        : 'border-[#E2D6C7] bg-[#FAF5EC] text-[#6B5B53] hover:border-[#8BA38C]'
                    }`}
                  >
                    {active && (
                      <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#4B664D] text-white flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                    <div className="h-12 flex items-center justify-center scale-75">
                      {item.id === 'fairy-lights' ? (
                        <svg viewBox="0 0 80 28" className="w-18 h-8">
                          <path d="M4 10 Q24 22 44 10 T76 10" fill="none" stroke="#6B5B53" strokeWidth="1.8" />
                          {[14, 30, 46, 62].map((cx, i) => (
                            <g key={cx}>
                              <circle cx={cx} cy={i % 2 === 0 ? 15 : 13} r="6" fill="#FBE5A2" opacity="0.5" />
                              <circle cx={cx} cy={i % 2 === 0 ? 15 : 13} r="3" fill="#FFF7D6" stroke="#C98A3A" strokeWidth="1" />
                            </g>
                          ))}
                        </svg>
                      ) : (
                        <ShelfDecorItem id={item.id} />
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-center leading-tight">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-xs text-[#6B5B53]">
              Use the arrow buttons above any item on the shelf to slide it left or right. Tap the brush icon on any book to change its cover, spine, or font.
            </p>
          </div>
        </div>
      )}

      {/* Search, Filter & Sort Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6B5B53] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search title, director, teal, amber, rainy night..."
            className="w-full pl-10 pr-4 py-2.5 min-h-[42px] rounded-xl bg-[#FFFDF9] border border-[#E2D6C7] text-sm text-[#2F2520] placeholder:text-[#8E7D73] focus:outline-none focus:border-[#9A4E50]"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            aria-label="Filter by genre"
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="flex-1 sm:flex-initial px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FFFDF9] border border-[#E2D6C7] text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
          >
            {availableGenres.map((g) => (
              <option key={g} value={g}>
                {g === 'All' ? 'All Genres' : g}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort books"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="flex-1 sm:flex-initial px-3 py-2.5 min-h-[42px] rounded-xl bg-[#FFFDF9] border border-[#E2D6C7] text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
          >
            <option value="date">Date Watched</option>
            <option value="rating">Highest Rated</option>
            <option value="title">Title A–Z</option>
          </select>
        </div>
      </div>

      {/* Palette & Vibe Filter Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {PALETTE_FILTER_PRESETS.map((preset) => {
          const active = palettePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setPalettePreset(preset.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#2F2520] border-[#2F2520] text-[#FFFDF9]'
                  : 'bg-[#FFFDF9] border-[#E2D6C7] text-[#6B5B53] hover:text-[#2F2520] hover:border-[#C98A8B]'
              }`}
            >
              {preset.swatches.length > 0 && (
                <span className="inline-flex items-center -space-x-1" aria-hidden="true">
                  {preset.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="w-2.5 h-2.5 rounded-full border border-white/70"
                      style={{backgroundColor: hex}}
                    />
                  ))}
                </span>
              )}
              <span>{preset.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Cozy Wooden Bookshelf */}
      {loading ? (
        <div className="rounded-2xl bg-[#F2EAE0]/60 border border-[#E2D6C7] p-12 text-center text-sm text-[#6B5B53]">
          Arranging books on the shelf...
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] px-6 py-14 text-center space-y-4">
          <BookOpen className="w-10 h-10 mx-auto text-[#C98A8B]" />
          <div className="max-w-md mx-auto">
            <h2 className="book-font-fraunces text-2xl font-semibold text-[#2F2520]">
              {books.length === 0 ? 'An empty wooden shelf' : 'No matching books'}
            </h2>
            <p className="mt-1.5 text-sm text-[#6B5B53]">
              {books.length === 0
                ? isOwner
                  ? 'Add your first film diary book or place a few illustrated starter books on your shelf to explore.'
                  : 'This shelf has no public books yet.'
                : 'Try clearing your search or choosing another genre.'}
            </p>
          </div>
          {books.length === 0 && isOwner && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {onAddMovie && (
                <button
                  type="button"
                  onClick={onAddMovie}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#9A4E50] hover:bg-[#833F41] text-white text-sm font-medium cursor-pointer"
                >
                  <BookPlus className="w-4 h-4" />
                  Add Your First Movie
                </button>
              )}
              {onSeedStarterBooks && (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeed}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#E7EEE6] hover:bg-[#D9E5D8] text-[#2F2520] text-sm font-medium cursor-pointer border border-[#4B664D]/30"
                >
                  <Sparkles className="w-4 h-4 text-[#4B664D]" />
                  {seeding ? 'Placing Books...' : 'Add 5 Starter Books'}
                </button>
              )}
            </div>
          )}
        </div>
      ) : viewMode === 'spines' ? (
        <div
          className={`rounded-2xl p-4 sm:p-7 border border-[#D8C9B7] shadow-[0_18px_40px_-24px_rgba(47,37,32,0.28)] space-y-8 shelf-back-${profile.shelfWood}`}
        >
          {spineRows.map((row, rowIndex) => {
            const {left, right} = getDecorForRow(rowIndex, spineRows.length);

            return (
              <div key={rowIndex} className="relative pt-8">
                {rowIndex === 0 && hasFairyLights && <FairyLightsStrand />}

                <div className="flex items-end justify-between gap-4 px-3 sm:px-6 overflow-x-auto pb-0.5 pt-6">
                  <div className="flex items-end gap-2 shrink-0">
                    {left.map((id) => renderDecorWithControls(id))}
                  </div>

                  <div className="flex items-end justify-center gap-2 sm:gap-3 shrink-0 mx-auto">
                    {row.map((book) => (
                      <BookSpine
                        key={book.id}
                        book={book}
                        onOpen={onOpenBook}
                        onCustomize={onCustomizeBook}
                        decorateMode={showStyler}
                      />
                    ))}
                  </div>

                  <div className="flex items-end gap-2 shrink-0">
                    {right.map((id) => renderDecorWithControls(id))}
                  </div>
                </div>

                <div
                  className={`h-5 sm:h-6 rounded-sm shelf-wood-${profile.shelfWood}`}
                  aria-hidden="true"
                />
                <div
                  className="flex justify-between px-8 sm:px-14"
                  aria-hidden="true"
                >
                  <div className="w-5 h-3.5 rounded-b-md bg-[#2F2520]/18" />
                  <div className="w-5 h-3.5 rounded-b-md bg-[#2F2520]/18" />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className={`rounded-2xl p-4 sm:p-7 border border-[#D8C9B7] shadow-[0_18px_40px_-24px_rgba(47,37,32,0.28)] space-y-10 shelf-back-${profile.shelfWood}`}
        >
          {coverRows.map((row, rowIndex) => (
            <div key={rowIndex} className="relative pt-5">
              {rowIndex === 0 && hasFairyLights && <FairyLightsStrand />}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7 px-2 sm:px-5 pb-1">
                {row.map((book) => (
                  <BookCoverCard
                    key={book.id}
                    book={book}
                    onOpen={onOpenBook}
                    onCustomize={onCustomizeBook}
                    decorateMode={showStyler}
                  />
                ))}
              </div>
              <div
                className={`mt-2 h-5 rounded-sm shelf-wood-${profile.shelfWood}`}
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      )}

      {filteredBooks.length > 0 && (
        <p className="text-center text-xs text-[#6B5B53]">
          Tap any book to read or decorate its review
          {onCustomizeBook ? ' · Use “Decorate Shelf” to style wood, plants, and book covers.' : '.'}
        </p>
      )}
    </div>
  );
}
