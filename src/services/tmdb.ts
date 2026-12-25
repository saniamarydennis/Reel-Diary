export interface TmdbSearchResult {
  id: number;
  title: string;
  year: string;
  genre: string;
  posterUrl: string;
  overview: string;
  voteAverage: number;
}

export type TmdbSearchResponse = {
  results: TmdbSearchResult[];
  source: 'proxy' | 'client' | 'unconfigured';
  message?: string;
};

// Standard TMDB genre ID -> Reel Diary genre name mapping
const TMDB_GENRE_MAP: Record<number, string> = {
  28: 'Adventure',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Thriller',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Animation',
  14: 'Fantasy',
  36: 'Drama',
  27: 'Horror',
  10402: 'Indie',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'Drama',
  53: 'Thriller',
  10752: 'Drama',
  37: 'Adventure',
};

interface RawTmdbMovie {
  id: number;
  title?: string;
  original_title?: string;
  release_date?: string;
  genre_ids?: number[];
  poster_path?: string | null;
  overview?: string;
  vote_average?: number;
}

function normalizeTmdbMovie(movie: RawTmdbMovie): TmdbSearchResult {
  const firstGenreId = Array.isArray(movie.genre_ids) ? movie.genre_ids[0] : undefined;
  const genre = (firstGenreId && TMDB_GENRE_MAP[firstGenreId]) || 'Drama';
  const year =
    typeof movie.release_date === 'string' && movie.release_date.length >= 4
      ? movie.release_date.slice(0, 4)
      : '';
  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : '';

  return {
    id: movie.id,
    title: movie.title || movie.original_title || 'Untitled',
    year,
    genre,
    posterUrl,
    overview: movie.overview || '',
    voteAverage: typeof movie.vote_average === 'number' ? movie.vote_average : 0,
  };
}

export async function searchTmdbMovies(query: string): Promise<TmdbSearchResponse> {
  const trimmed = query.trim();
  if (!trimmed) {
    return {results: [], source: 'client'};
  }

  // 1. Try server-side Express proxy first (keeps TMDB_API_KEY private on Node/AI Studio hosts)
  try {
    const proxyRes = await fetch(
      `/api/tmdb/search?q=${encodeURIComponent(trimmed)}`,
    );
    if (proxyRes.ok) {
      const data = await proxyRes.json();
      const raw: RawTmdbMovie[] = Array.isArray(data.results) ? data.results : [];
      return {
        results: raw.map(normalizeTmdbMovie),
        source: 'proxy',
      };
    }
    // 503 means proxy exists but server TMDB_API_KEY isn't set; fall through to VITE_TMDB_API_KEY
  } catch {
    // Running on static host (e.g., GitHub Pages) with no /api proxy; fall through
  }

  // 2. Static GitHub Pages fallback using VITE_TMDB_API_KEY build-time env var
  const clientKey = import.meta.env.VITE_TMDB_API_KEY as string | undefined;
  if (!clientKey) {
    return {
      results: [],
      source: 'unconfigured',
      message:
        'Add TMDB_API_KEY (server env) or VITE_TMDB_API_KEY (GitHub Pages build secret) to enable live movie search, or enter details manually below.',
    };
  }

  const url = new URL('https://api.themoviedb.org/3/search/movie');
  url.searchParams.set('api_key', clientKey);
  url.searchParams.set('query', trimmed);
  url.searchParams.set('include_adult', 'false');
  url.searchParams.set('language', 'en-US');
  url.searchParams.set('page', '1');

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`TMDB search failed (${res.status}). Check your TMDB API key.`);
  }
  const data = await res.json();
  const raw: RawTmdbMovie[] = Array.isArray(data.results) ? data.results.slice(0, 10) : [];
  return {
    results: raw.map(normalizeTmdbMovie),
    source: 'client',
  };
}
