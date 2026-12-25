import {useEffect, useState} from 'react';
import {Film, Globe, Loader2, Lock, Search, X} from 'lucide-react';
import {searchTmdbMovies, type TmdbSearchResult} from '../services/tmdb';
import {
  COVER_SWATCHES,
  GENRES,
  MOOD_TAGS,
  SPINE_DESIGN_OPTIONS,
  TITLE_FONT_OPTIONS,
  WATCH_TIME_OPTIONS,
  WEATHER_NOTE_OPTIONS,
  getBookTitlePaletteSuggestion,
  type MovieBook,
  type SpineDesign,
  type TitleFont,
  type WatchTime,
} from '../types';
import {StarRating} from './StarRating';

interface AddMovieModalProps {
  ownerName: string;
  onClose: () => void;
  onAdd: (
    book: Omit<MovieBook, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
}

export function AddMovieModal({ownerName, onClose, onAdd}: AddMovieModalProps) {
  const [mode, setMode] = useState<'tmdb' | 'manual'>('tmdb');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TmdbSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [tmdbMessage, setTmdbMessage] = useState('');

  const [title, setTitle] = useState('');
  const [year, setYear] = useState('');
  const [genre, setGenre] = useState<string>('Drama');
  const [director, setDirector] = useState('');
  const [tmdbId, setTmdbId] = useState<number | undefined>(undefined);
  const [posterUrl, setPosterUrl] = useState('');
  const [rating, setRating] = useState(4.5);
  const [moodTag, setMoodTag] = useState<string>('Cozy');
  const [watchedDate, setWatchedDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [watchTime, setWatchTime] = useState<WatchTime>('evening');
  const [weatherNote, setWeatherNote] = useState('');
  const [watchedWith, setWatchedWith] = useState('');
  const [opinion, setOpinion] = useState('');
  const [favoriteQuote, setFavoriteQuote] = useState('');
  const [isPublic, setIsPublic] = useState(true);

  const [coverColor, setCoverColor] = useState('#C98A8B');
  const [spineColor, setSpineColor] = useState('#A76A6C');
  const [accentColor, setAccentColor] = useState('#FFFDF8');
  const [spineDesign, setSpineDesign] = useState<SpineDesign>('classic');
  const [titleFont, setTitleFont] = useState<TitleFont>('fraunces');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Debounced TMDB search
  useEffect(() => {
    if (mode !== 'tmdb') return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setTmdbMessage('');
      setSearching(false);
      return;
    }

    const handle = window.setTimeout(async () => {
      setSearching(true);
      setTmdbMessage('');
      try {
        const res = await searchTmdbMovies(trimmed);
        setResults(res.results);
        if (res.source === 'unconfigured' && res.message) {
          setTmdbMessage(res.message);
        } else if (res.results.length === 0) {
          setTmdbMessage(`No movies found for "${trimmed}". Try another title or switch to Manual.`);
        }
      } catch (err) {
        setResults([]);
        setTmdbMessage(
          err instanceof Error ? err.message : 'Could not search TMDB right now.',
        );
      } finally {
        setSearching(false);
      }
    }, 380);

    return () => window.clearTimeout(handle);
  }, [query, mode]);

  function handleSelectTmdbResult(movie: TmdbSearchResult) {
    setTitle(movie.title);
    setYear(movie.year);
    setGenre(movie.genre);
    setTmdbId(movie.id);
    setPosterUrl(movie.posterUrl);
    const suggestion = getBookTitlePaletteSuggestion(movie.genre);
    setCoverColor(suggestion.coverColor);
    setSpineColor(suggestion.spineColor);
    setAccentColor(suggestion.accentColor);
    setMode('manual');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a movie title.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onAdd({
        ownerName,
        title: title.trim(),
        year: year.trim(),
        genre,
        ...(director.trim() ? {director: director.trim()} : {}),
        ...(tmdbId !== undefined ? {tmdbId} : {}),
        posterUrl: posterUrl.trim(),
        rating,
        opinion: opinion.trim(),
        favoriteQuote: favoriteQuote.trim(),
        moodTag,
        watchedDate,
        watchTime,
        ...(weatherNote.trim() ? {weatherNote: weatherNote.trim()} : {}),
        watchedWith: watchedWith.trim(),
        isPublic,
        coverColor,
        spineColor,
        accentColor,
        spineDesign,
        titleFont,
        pageTexture: 'cream',
        memories: posterUrl.trim()
          ? [
              {
                id: `poster-${Date.now()}`,
                url: posterUrl.trim(),
                caption: `${title.trim()} (${year.trim() || 'Film'})`,
                kind: 'poster',
                timestampNote: 'Poster',
                x: 14,
                y: 12,
                rotation: -2,
              },
            ]
          : [],
        memoriesLayout: 'polaroid',
        decorations: [],
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add this book.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2F2520]/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Add Movie to Shelf"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[92vh] bg-[#FFFDF9] rounded-t-3xl sm:rounded-2xl shadow-[0_24px_60px_-20px_rgba(47,37,32,0.45)] border border-[#E2D6C7] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-[#E2D6C7] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="book-font-fraunces text-xl sm:text-2xl font-semibold text-[#2F2520]">
              Add Movie Book
            </h2>
            <p className="text-xs sm:text-sm text-[#6B5B53]">
              Search TMDB to auto-fill details, or enter your own.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded-full hover:bg-[#F2EAE0] text-[#6B5B53] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Mode Switch */}
        <div className="px-5 sm:px-7 pt-4 shrink-0">
          <div className="inline-flex p-1 rounded-xl bg-[#F2EAE0] gap-1">
            <button
              type="button"
              onClick={() => setMode('tmdb')}
              className={`px-4 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                mode === 'tmdb'
                  ? 'bg-[#FFFDF9] text-[#2F2520] shadow-sm'
                  : 'text-[#6B5B53] hover:text-[#2F2520]'
              }`}
            >
              Search TMDB
            </button>
            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`px-4 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                mode === 'manual'
                  ? 'bg-[#FFFDF9] text-[#2F2520] shadow-sm'
                  : 'text-[#6B5B53] hover:text-[#2F2520]'
              }`}
            >
              Book Details {title ? '· Ready' : ''}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {mode === 'tmdb' ? (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-[#6B5B53] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a movie title (e.g. Spirited Away, Before Sunrise)..."
                  autoFocus
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm text-[#2F2520] placeholder:text-[#8E7D73] focus:outline-none focus:border-[#9A4E50]"
                />
                {searching && (
                  <Loader2 className="w-4 h-4 text-[#9A4E50] animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
                )}
              </div>

              {tmdbMessage && (
                <div className="rounded-xl bg-[#F2EAE0]/70 border border-[#E2D6C7] px-4 py-3 text-xs text-[#6B5B53] leading-relaxed">
                  <p>{tmdbMessage}</p>
                  <button
                    type="button"
                    onClick={() => {
                      if (query.trim() && !title) setTitle(query.trim());
                      setMode('manual');
                    }}
                    className="mt-2 font-semibold text-[#9A4E50] hover:underline cursor-pointer"
                  >
                    Enter &ldquo;{query.trim() || 'movie'}&rdquo; manually
                  </button>
                </div>
              )}

              {results.length > 0 && (
                <ul className="divide-y divide-[#E2D6C7]/70 rounded-xl border border-[#E2D6C7] bg-[#FAF5EC]/50 overflow-hidden">
                  {results.map((movie) => (
                    <li key={movie.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectTmdbResult(movie)}
                        className="w-full p-3 flex items-center gap-3.5 text-left hover:bg-[#F2EAE0]/80 transition-colors cursor-pointer"
                      >
                        <div className="w-12 h-18 rounded-md overflow-hidden bg-[#E2D6C7] shrink-0 flex items-center justify-center">
                          {movie.posterUrl ? (
                            <img
                              src={movie.posterUrl}
                              alt={movie.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Film className="w-5 h-5 text-[#6B5B53]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-sm text-[#2F2520] truncate">
                            {movie.title}
                          </div>
                          <div className="text-xs text-[#6B5B53] mt-0.5 flex items-center gap-1.5">
                            <span>{movie.year || 'Unknown year'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{movie.genre}</span>
                            {movie.voteAverage > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  TMDB {movie.voteAverage.toFixed(1)}
                                </span>
                              </>
                            )}
                          </div>
                          {movie.overview && (
                            <p className="text-xs text-[#6B5B53]/85 line-clamp-2 mt-1">
                              {movie.overview}
                            </p>
                          )}
                        </div>
                        <span className="text-xs font-medium text-[#9A4E50] shrink-0 pr-1">
                          Use
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {!query.trim() && !tmdbMessage && (
                <div className="py-10 text-center text-sm text-[#6B5B53]">
                  <Film className="w-8 h-8 mx-auto mb-2.5 text-[#C98A8B]" />
                  <p>Search any movie title to auto-fill its poster, year, and genre.</p>
                </div>
              )}
            </div>
          ) : (
            <form id="add-movie-form" onSubmit={handleSubmit} className="space-y-5">
              {/* Poster preview + core metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-5 items-start">
                <div className="w-28 h-40 mx-auto sm:mx-0 rounded-lg overflow-hidden bg-[#F2EAE0] border border-[#E2D6C7] flex items-center justify-center shrink-0">
                  {posterUrl ? (
                    <img
                      src={posterUrl}
                      alt={title || 'Movie poster'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Film className="w-6 h-6 text-[#8E7D73]" />
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                      Movie Title
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Before Sunrise"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                        Year
                      </label>
                      <input
                        type="text"
                        maxLength={10}
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        placeholder="1995"
                        className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm text-[#2F2520] tabular-nums focus:outline-none focus:border-[#9A4E50]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                        Genre
                      </label>
                      <select
                        value={genre}
                        onChange={(e) => setGenre(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
                      >
                        {GENRES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                      Poster URL (optional)
                    </label>
                    <input
                      type="url"
                      value={posterUrl}
                      onChange={(e) => setPosterUrl(e.target.value)}
                      placeholder="https://image.tmdb.org/..."
                      className="w-full px-3 py-2 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-xs text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
                    />
                  </div>
                </div>
              </div>

              {/* Rating & Mood */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-[#6B5B53] mb-1.5">
                    Your Rating
                  </label>
                  <StarRating value={rating} onChange={setRating} size="lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                    Mood Tag
                  </label>
                  <select
                    value={moodTag}
                    onChange={(e) => setMoodTag(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
                  >
                    {MOOD_TAGS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date, director, time & atmosphere */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                    Director (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={director}
                    onChange={(e) => setDirector(e.target.value)}
                    placeholder="e.g. R. Linklater"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                    Date Watched
                  </label>
                  <input
                    type="date"
                    value={watchedDate}
                    onChange={(e) => setWatchedDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                    Time of Day
                  </label>
                  <select
                    value={watchTime}
                    onChange={(e) => setWatchTime(e.target.value as WatchTime)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
                  >
                    {WATCH_TIME_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                    Atmosphere / Weather
                  </label>
                  <select
                    value={weatherNote}
                    onChange={(e) => setWeatherNote(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
                  >
                    <option value="">None</option>
                    {WEATHER_NOTE_OPTIONS.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                    Watched With
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={watchedWith}
                    onChange={(e) => setWatchedWith(e.target.value)}
                    placeholder="e.g. By myself, Maya & tea"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
                  />
                </div>
              </div>

              {/* Opinion & Favorite Quote */}
              <div>
                <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                  How did it make you feel?
                </label>
                <textarea
                  rows={3}
                  maxLength={4000}
                  value={opinion}
                  onChange={(e) => setOpinion(e.target.value)}
                  placeholder="Write your honest reflection, favorite moments, or what lingered after the credits..."
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm text-[#2F2520] leading-relaxed focus:outline-none focus:border-[#9A4E50]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                  Favorite Quote
                </label>
                <input
                  type="text"
                  maxLength={500}
                  value={favoriteQuote}
                  onChange={(e) => setFavoriteQuote(e.target.value)}
                  placeholder="A line you want to remember..."
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm text-[#2F2520] book-font-caveat text-xl focus:outline-none focus:border-[#9A4E50]"
                />
              </div>

              {/* Initial Book Binding Customization */}
              <div className="pt-3 border-t border-[#E2D6C7] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#2F2520]">
                    Book Cover &amp; Spine Style
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPublic((p) => !p)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5B53] hover:text-[#2F2520] cursor-pointer"
                  >
                    {isPublic ? (
                      <>
                        <Globe className="w-3.5 h-3.5 text-[#4B664D]" />
                        Public book
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-[#9A4E50]" />
                        Private book
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {COVER_SWATCHES.slice(0, 8).map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => {
                        setCoverColor(s.cover);
                        setSpineColor(s.spine);
                        setAccentColor(s.accent);
                      }}
                      title={s.label}
                      aria-label={s.label}
                      className={`w-8 h-8 rounded-lg overflow-hidden border-2 cursor-pointer relative ${
                        coverColor === s.cover ? 'border-[#2F2520]' : 'border-transparent'
                      }`}
                    >
                      <span
                        className="absolute inset-y-0 left-0 w-1/3"
                        style={{backgroundColor: s.spine}}
                      />
                      <span
                        className="absolute inset-y-0 right-0 w-2/3"
                        style={{backgroundColor: s.cover}}
                      />
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={spineDesign}
                    onChange={(e) => setSpineDesign(e.target.value as SpineDesign)}
                    className="px-3 py-2 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-xs text-[#2F2520]"
                  >
                    {SPINE_DESIGN_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        Spine: {opt.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={titleFont}
                    onChange={(e) => setTitleFont(e.target.value as TitleFont)}
                    className="px-3 py-2 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-xs text-[#2F2520]"
                  >
                    {TITLE_FONT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        Font: {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <p className="text-xs text-[#8A2E32] bg-[#FBEAEA] border border-[#E5B8B8] rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-7 py-4 border-t border-[#E2D6C7] bg-[#FAF5EC] flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 min-h-[42px] rounded-xl text-sm font-medium text-[#6B5B53] hover:text-[#2F2520] hover:bg-[#F2EAE0] cursor-pointer"
          >
            Cancel
          </button>
          {mode === 'manual' && (
            <button
              type="submit"
              form="add-movie-form"
              disabled={submitting}
              className="px-5 py-2 min-h-[42px] rounded-xl bg-[#9A4E50] hover:bg-[#833F41] disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
            >
              {submitting ? 'Shelving...' : 'Place on Shelf'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
