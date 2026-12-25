import type {
  DecorationItem,
  MoodAxis,
  MoodWeights,
  MovieBook,
  PaletteSwatch,
  WatchTime,
} from '../types';

export const MOOD_AXES: MoodAxis[] = ['nostalgic', 'tense', 'cozy', 'surreal'];

export const MOOD_AXIS_META: Record<
  MoodAxis,
  {label: string; color: string}
> = {
  nostalgic: {label: 'Nostalgic', color: '#B97862'},
  tense: {label: 'Tense', color: '#526576'},
  cozy: {label: 'Cozy', color: '#5F7460'},
  surreal: {label: 'Surreal', color: '#8E4B4E'},
};

const STICKER_WEIGHT_MAP: Record<string, MoodWeights> = {
  ticket: {nostalgic: 0.45, tense: 0.12, cozy: 0.3, surreal: 0.13},
  clapper: {nostalgic: 0.28, tense: 0.36, cozy: 0.14, surreal: 0.22},
  popcorn: {nostalgic: 0.22, tense: 0.14, cozy: 0.56, surreal: 0.08},
  heart: {nostalgic: 0.4, tense: 0.06, cozy: 0.48, surreal: 0.06},
  moon: {nostalgic: 0.22, tense: 0.18, cozy: 0.16, surreal: 0.44},
  'film-reel': {nostalgic: 0.54, tense: 0.14, cozy: 0.18, surreal: 0.14},
  daisy: {nostalgic: 0.28, tense: 0.04, cozy: 0.56, surreal: 0.12},
  sparkle: {nostalgic: 0.2, tense: 0.1, cozy: 0.24, surreal: 0.46},
  star: {nostalgic: 0.24, tense: 0.08, cozy: 0.28, surreal: 0.4},
  ribbon: {nostalgic: 0.46, tense: 0.04, cozy: 0.42, surreal: 0.08},
  teacup: {nostalgic: 0.26, tense: 0.02, cozy: 0.66, surreal: 0.06},
  'rose-stripe': {nostalgic: 0.42, tense: 0.04, cozy: 0.46, surreal: 0.08},
  'sage-grid': {nostalgic: 0.22, tense: 0.06, cozy: 0.6, surreal: 0.12},
  'butter-dots': {nostalgic: 0.36, tense: 0.04, cozy: 0.52, surreal: 0.08},
  'lavender-wash': {nostalgic: 0.28, tense: 0.14, cozy: 0.18, surreal: 0.4},
  'kraft-solid': {nostalgic: 0.5, tense: 0.1, cozy: 0.34, surreal: 0.06},
  swirl: {nostalgic: 0.18, tense: 0.16, cozy: 0.16, surreal: 0.5},
  underline: {nostalgic: 0.3, tense: 0.24, cozy: 0.28, surreal: 0.18},
  arrow: {nostalgic: 0.22, tense: 0.34, cozy: 0.2, surreal: 0.24},
  burst: {nostalgic: 0.16, tense: 0.42, cozy: 0.1, surreal: 0.32},
  hearts: {nostalgic: 0.4, tense: 0.04, cozy: 0.48, surreal: 0.08},
  bracket: {nostalgic: 0.32, tense: 0.2, cozy: 0.28, surreal: 0.2},
  handwritten: {nostalgic: 0.48, tense: 0.08, cozy: 0.34, surreal: 0.1},
};

function hexToRgb(hex: string): [number, number, number] | null {
  const match = /^#([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!match) return null;
  const num = parseInt(match[1], 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function colorMoodAdjustment(hex: string): MoodWeights {
  const rgb = hexToRgb(hex);
  if (!rgb) return {nostalgic: 0, tense: 0, cozy: 0, surreal: 0};
  const [r, g, b] = rgb;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const warmth = (r - b) / 255;
  const coolness = (b - r) / 255;
  return {
    nostalgic: Math.max(0, warmth * 0.22 + (lum > 0.4 && lum < 0.78 ? 0.08 : 0)),
    tense: Math.max(0, (1 - lum) * 0.22 + coolness * 0.1),
    cozy: Math.max(0, lum * 0.16 + warmth * 0.18),
    surreal: Math.max(0, coolness * 0.24 + (Math.abs(g - r) < 40 && b > 110 ? 0.08 : 0)),
  };
}

function normalizeWeights(raw: MoodWeights): MoodWeights {
  const sum = raw.nostalgic + raw.tense + raw.cozy + raw.surreal;
  if (sum <= 0.0001) {
    return {nostalgic: 0.25, tense: 0.25, cozy: 0.25, surreal: 0.25};
  }
  return {
    nostalgic: Math.round((raw.nostalgic / sum) * 100) / 100,
    tense: Math.round((raw.tense / sum) * 100) / 100,
    cozy: Math.round((raw.cozy / sum) * 100) / 100,
    surreal: Math.round((raw.surreal / sum) * 100) / 100,
  };
}

/**
 * Computes normalized sticker-to-mood weights from placed decorations
 * (sticker_id/kind, position, rotation, and color_hex), blended gently with
 * the book's chosen mood tag.
 */
export function computeDecorationMoodWeights(
  decorations: DecorationItem[],
  moodTag = '',
): MoodWeights {
  const totals: MoodWeights = {nostalgic: 0, tense: 0, cozy: 0, surreal: 0};

  for (const item of decorations) {
    const base = STICKER_WEIGHT_MAP[item.kind] ?? {
      nostalgic: 0.25,
      tense: 0.25,
      cozy: 0.25,
      surreal: 0.25,
    };
    const colorAdj = colorMoodAdjustment(item.color);
    // Subtle positional/tilt weighting: tilted notes lean slightly surreal/expressive
    const tiltBoost = Math.min(0.15, Math.abs(item.rotation || 0) / 180);
    const scaleFactor = Math.max(0.6, Math.min(1.6, item.scale || 1));

    totals.nostalgic += (base.nostalgic + colorAdj.nostalgic) * scaleFactor;
    totals.tense += (base.tense + colorAdj.tense) * scaleFactor;
    totals.cozy += (base.cozy + colorAdj.cozy) * scaleFactor;
    totals.surreal += (base.surreal + colorAdj.surreal + tiltBoost) * scaleFactor;
  }

  const tag = moodTag.toLowerCase();
  const tagWeight = decorations.length === 0 ? 1 : 0.45;
  if (tag.includes('nostalg') || tag.includes('wistful') || tag.includes('bitter')) {
    totals.nostalgic += tagWeight;
  } else if (tag.includes('eerie') || tag.includes('thrill')) {
    totals.tense += tagWeight;
  } else if (tag.includes('cozy') || tag.includes('heart') || tag.includes('comfort') || tag.includes('joy')) {
    totals.cozy += tagWeight;
  } else if (tag.includes('dream') || tag.includes('reflect') || tag.includes('quiet')) {
    totals.surreal += tagWeight;
  } else if (decorations.length === 0) {
    totals.nostalgic += 0.35;
    totals.cozy += 0.35;
    totals.surreal += 0.15;
    totals.tense += 0.15;
  }

  return normalizeWeights(totals);
}

export function dominantMoodAxis(weights: MoodWeights): MoodAxis {
  return MOOD_AXES.reduce((best, axis) =>
    weights[axis] > weights[best] ? axis : best,
  );
}

export interface TimelinePoint {
  bookId: string;
  title: string;
  watchedDate: string;
  season: string;
  watchTime: WatchTime;
  director: string;
  rating: number;
  rollingAvg: number; // AVG(...) OVER (ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)
  lagDelta: number | null; // rating - LAG(rating) OVER (ORDER BY watchedDate)
  dominantMood: MoodAxis;
}

export interface SeasonDriftBucket {
  season: 'Winter' | 'Spring' | 'Summer' | 'Autumn';
  count: number;
  avgRating: number;
  dominantMood: MoodAxis;
  weights: MoodWeights;
}

export interface DirectorStreak {
  director: string;
  count: number;
  avgRating: number;
  titles: string[];
  latestDate: string;
}

export interface WatchTimeComparison {
  lateNightCount: number;
  lateNightAvg: number;
  lateNightMood: MoodAxis;
  earlierCount: number;
  earlierAvg: number;
  earlierMood: MoodAxis;
}

export interface MoodDriftReport {
  timeline: TimelinePoint[];
  seasons: SeasonDriftBucket[];
  watchTimes: WatchTimeComparison;
  directorStreaks: DirectorStreak[];
  overallWeights: MoodWeights;
}

function getSeason(isoDate: string): 'Winter' | 'Spring' | 'Summer' | 'Autumn' {
  const m = Number(isoDate.slice(5, 7));
  if (m === 12 || m === 1 || m === 2) return 'Winter';
  if (m >= 3 && m <= 5) return 'Spring';
  if (m >= 6 && m <= 8) return 'Summer';
  return 'Autumn';
}

/**
 * Computes windowed time-series mood drift analytics across screenings:
 * ordered rolling 3-film moving average, LAG rating deltas, seasonal cohorts,
 * late-night vs daytime mood shifts, and director streaks.
 */
export function computeMoodDriftReport(books: MovieBook[]): MoodDriftReport {
  const ordered = [...books]
    .filter((b) => Boolean(b.watchedDate || b.title))
    .sort((a, b) => (a.watchedDate || '0000-00-00').localeCompare(b.watchedDate || '0000-00-00'));

  const overallTotals: MoodWeights = {nostalgic: 0, tense: 0, cozy: 0, surreal: 0};

  const timeline: TimelinePoint[] = ordered.map((book, idx) => {
    const weights = book.moodWeights ?? computeDecorationMoodWeights(book.decorations, book.moodTag);
    overallTotals.nostalgic += weights.nostalgic;
    overallTotals.tense += weights.tense;
    overallTotals.cozy += weights.cozy;
    overallTotals.surreal += weights.surreal;

    const windowStart = Math.max(0, idx - 2);
    const slice = ordered.slice(windowStart, idx + 1);
    const rollingAvg =
      slice.reduce((acc, item) => acc + (Number(item.rating) || 0), 0) / slice.length;
    const prevRating = idx > 0 ? Number(ordered[idx - 1].rating) || 0 : null;
    const currRating = Number(book.rating) || 0;

    return {
      bookId: book.id,
      title: book.title,
      watchedDate: book.watchedDate || '',
      season: book.watchedDate ? getSeason(book.watchedDate) : 'Autumn',
      watchTime: book.watchTime ?? 'evening',
      director: book.director?.trim() || '',
      rating: currRating,
      rollingAvg: Math.round(rollingAvg * 100) / 100,
      lagDelta: prevRating === null ? null : Math.round((currRating - prevRating) * 10) / 10,
      dominantMood: dominantMoodAxis(weights),
    };
  });

  // Seasonal cohort aggregation
  const seasonOrder: ('Winter' | 'Spring' | 'Summer' | 'Autumn')[] = [
    'Winter',
    'Spring',
    'Summer',
    'Autumn',
  ];
  const seasonMap = new Map<string, {count: number; sumRating: number; weights: MoodWeights}>();
  for (const s of seasonOrder) {
    seasonMap.set(s, {
      count: 0,
      sumRating: 0,
      weights: {nostalgic: 0, tense: 0, cozy: 0, surreal: 0},
    });
  }

  // Late-night vs earlier comparison
  const lateTotals: MoodWeights = {nostalgic: 0, tense: 0, cozy: 0, surreal: 0};
  const earlyTotals: MoodWeights = {nostalgic: 0, tense: 0, cozy: 0, surreal: 0};
  let lateCount = 0;
  let lateSum = 0;
  let earlyCount = 0;
  let earlySum = 0;

  for (const book of ordered) {
    const weights = book.moodWeights ?? computeDecorationMoodWeights(book.decorations, book.moodTag);
    const s = book.watchedDate ? getSeason(book.watchedDate) : 'Autumn';
    const bucket = seasonMap.get(s)!;
    bucket.count += 1;
    bucket.sumRating += Number(book.rating) || 0;
    bucket.weights.nostalgic += weights.nostalgic;
    bucket.weights.tense += weights.tense;
    bucket.weights.cozy += weights.cozy;
    bucket.weights.surreal += weights.surreal;

    if (book.watchTime === 'late-night') {
      lateCount += 1;
      lateSum += Number(book.rating) || 0;
      lateTotals.nostalgic += weights.nostalgic;
      lateTotals.tense += weights.tense;
      lateTotals.cozy += weights.cozy;
      lateTotals.surreal += weights.surreal;
    } else {
      earlyCount += 1;
      earlySum += Number(book.rating) || 0;
      earlyTotals.nostalgic += weights.nostalgic;
      earlyTotals.tense += weights.tense;
      earlyTotals.cozy += weights.cozy;
      earlyTotals.surreal += weights.surreal;
    }
  }

  const seasons: SeasonDriftBucket[] = seasonOrder
    .map((season) => {
      const b = seasonMap.get(season)!;
      const norm = normalizeWeights(b.weights);
      return {
        season,
        count: b.count,
        avgRating: b.count > 0 ? Math.round((b.sumRating / b.count) * 100) / 100 : 0,
        dominantMood: dominantMoodAxis(norm),
        weights: norm,
      };
    })
    .filter((b) => b.count > 0);

  // Director streaks (grouping consecutive or repeated director entries)
  const dirMap = new Map<string, {count: number; sum: number; titles: string[]; latestDate: string}>();
  for (const book of ordered) {
    const dir = book.director?.trim();
    if (!dir) continue;
    const prev = dirMap.get(dir) ?? {count: 0, sum: 0, titles: [], latestDate: ''};
    prev.count += 1;
    prev.sum += Number(book.rating) || 0;
    prev.titles.push(book.title);
    if ((book.watchedDate || '') >= prev.latestDate) prev.latestDate = book.watchedDate || '';
    dirMap.set(dir, prev);
  }

  const directorStreaks: DirectorStreak[] = [...dirMap.entries()]
    .map(([director, d]) => ({
      director,
      count: d.count,
      avgRating: Math.round((d.sum / d.count) * 100) / 100,
      titles: d.titles,
      latestDate: d.latestDate,
    }))
    .sort((a, b) => b.count - a.count || b.avgRating - a.avgRating)
    .slice(0, 6);

  return {
    timeline,
    seasons,
    watchTimes: {
      lateNightCount: lateCount,
      lateNightAvg: lateCount > 0 ? Math.round((lateSum / lateCount) * 100) / 100 : 0,
      lateNightMood: dominantMoodAxis(normalizeWeights(lateTotals)),
      earlierCount: earlyCount,
      earlierAvg: earlyCount > 0 ? Math.round((earlySum / earlyCount) * 100) / 100 : 0,
      earlierMood: dominantMoodAxis(normalizeWeights(earlyTotals)),
    },
    directorStreaks,
    overallWeights: normalizeWeights(overallTotals),
  };
}

// ---- Palette preset matching ----

export interface PaletteFilterPreset {
  id: string;
  label: string;
  swatches: string[];
  targetFamilies: string[];
  weatherMatch?: string;
}

export const PALETTE_FILTER_PRESETS: PaletteFilterPreset[] = [
  {id: 'all', label: 'All Colors', swatches: [], targetFamilies: []},
  {id: 'teal-amber', label: 'Teal & Amber', swatches: ['#2F6F72', '#CF8B41'], targetFamilies: ['Teal', 'Amber', 'Slate']},
  {id: 'rose-cream', label: 'Rose & Cream', swatches: ['#C98A8B', '#EADCC9'], targetFamilies: ['Rose', 'Cream', 'Terracotta']},
  {id: 'sage-moss', label: 'Sage & Moss', swatches: ['#6B856C', '#4E6350'], targetFamilies: ['Sage', 'Cream']},
  {id: 'slate-night', label: 'Slate & Night', swatches: ['#526576', '#3A3A4A'], targetFamilies: ['Slate', 'Indigo', 'Charcoal', 'Plum']},
  {id: 'rainy-night', label: 'Rainy Night', swatches: ['#4A6674', '#8A96A4'], targetFamilies: [], weatherMatch: 'rain'},
];

function colorDistance(a: [number, number, number], b: [number, number, number]): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

export function bookPaletteForFilter(book: MovieBook): PaletteSwatch[] {
  if (book.dominantPalette && book.dominantPalette.length > 0) {
    return book.dominantPalette;
  }
  return [
    {hex: book.coverColor, weight: 0.5, family: classifyHexFamily(book.coverColor), mood: 'Cozy'},
    {hex: book.spineColor, weight: 0.35, family: classifyHexFamily(book.spineColor), mood: 'Nostalgic'},
    {hex: book.accentColor, weight: 0.15, family: classifyHexFamily(book.accentColor), mood: 'Cozy'},
  ];
}

export function classifyHexFamily(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return 'Cream';
  const refs: [string, [number, number, number]][] = [
    ['Teal', [38, 112, 116]],
    ['Amber', [209, 138, 58]],
    ['Rose', [184, 110, 114]],
    ['Sage', [116, 144, 114]],
    ['Slate', [96, 118, 138]],
    ['Cream', [236, 224, 206]],
    ['Terracotta', [178, 108, 86]],
    ['Plum', [102, 74, 86]],
    ['Indigo', [60, 74, 112]],
    ['Charcoal', [48, 44, 42]],
  ];
  let best = 'Cream';
  let minD = Infinity;
  for (const [label, ref] of refs) {
    const d = colorDistance(rgb, ref);
    if (d < minD) {
      minD = d;
      best = label;
    }
  }
  return best;
}

export function matchesPalettePreset(book: MovieBook, presetId: string): boolean {
  if (!presetId || presetId === 'all') return true;
  const preset = PALETTE_FILTER_PRESETS.find((p) => p.id === presetId);
  if (!preset) return true;

  if (preset.weatherMatch) {
    const haystack = `${book.weatherNote || ''} ${book.moodTag || ''} ${book.opinion || ''}`.toLowerCase();
    return haystack.includes(preset.weatherMatch);
  }

  const swatches = bookPaletteForFilter(book);
  return swatches.some((s) => preset.targetFamilies.includes(s.family));
}

// ---- Spoiler-safe paragraph parser ----

export interface OpinionSegment {
  text: string;
  isSpoiler: boolean;
}

/**
 * Splits a review into safe plain-text and [spoiler]...[/spoiler] segments
 * without using raw HTML injection.
 */
export function parseSpoilerSegments(opinion: string): OpinionSegment[] {
  if (!opinion) return [];
  const regex = /\[spoiler\]([\s\S]*?)\[\/spoiler\]/gi;
  const segments: OpinionSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(opinion)) !== null) {
    if (match.index > lastIndex) {
      const before = opinion.slice(lastIndex, match.index);
      if (before.trim()) {
        segments.push({text: before.trim(), isSpoiler: false});
      }
    }
    const inner = match[1].trim();
    if (inner) {
      segments.push({text: inner, isSpoiler: true});
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < opinion.length) {
    const tail = opinion.slice(lastIndex);
    if (tail.trim()) {
      segments.push({text: tail.trim(), isSpoiler: false});
    }
  }

  return segments.length > 0 ? segments : [{text: opinion.trim(), isSpoiler: false}];
}

export function hasSpoilers(opinion: string): boolean {
  return /\[spoiler\][\s\S]*?\[\/spoiler\]/i.test(opinion);
}

// ---- Spoiler-safe public Time Capsule URL codec ----

export interface TimeCapsulePayload {
  v: 1;
  title: string;
  year: string;
  genre: string;
  director?: string;
  rating: number;
  favoriteQuote: string;
  moodTag: string;
  watchedDate: string;
  watchTime?: WatchTime;
  weatherNote?: string;
  coverColor: string;
  spineColor: string;
  accentColor: string;
  ownerName: string;
  posterUrl?: string;
  segments: OpinionSegment[];
  palette: PaletteSwatch[];
  moodWeights: MoodWeights;
}

function isSafeDisplayUrl(url: string | undefined): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function encodeTimeCapsuleUrl(book: MovieBook): string {
  const payload: TimeCapsulePayload = {
    v: 1,
    title: book.title.slice(0, 120),
    year: book.year.slice(0, 10),
    genre: book.genre.slice(0, 40),
    ...(book.director ? {director: book.director.slice(0, 80)} : {}),
    rating: Math.max(0.5, Math.min(5, Number(book.rating) || 4)),
    favoriteQuote: book.favoriteQuote.slice(0, 400),
    moodTag: book.moodTag.slice(0, 40),
    watchedDate: book.watchedDate.slice(0, 20),
    ...(book.watchTime ? {watchTime: book.watchTime} : {}),
    ...(book.weatherNote ? {weatherNote: book.weatherNote.slice(0, 60)} : {}),
    coverColor: /^#[0-9a-fA-F]{6}$/.test(book.coverColor) ? book.coverColor : '#9A4E50',
    spineColor: /^#[0-9a-fA-F]{6}$/.test(book.spineColor) ? book.spineColor : '#6E383B',
    accentColor: /^#[0-9a-fA-F]{6}$/.test(book.accentColor) ? book.accentColor : '#FFFDF8',
    ownerName: book.ownerName.slice(0, 60),
    ...(isSafeDisplayUrl(book.posterUrl) ? {posterUrl: book.posterUrl} : {}),
    segments: parseSpoilerSegments(book.opinion).slice(0, 24),
    palette: bookPaletteForFilter(book).slice(0, 5),
    moodWeights: book.moodWeights ?? computeDecorationMoodWeights(book.decorations, book.moodTag),
  };

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64url = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#capsule=${b64url}`;
}

export function decodeTimeCapsuleHash(hash: string): TimeCapsulePayload | null {
  if (!hash.startsWith('#capsule=')) return null;
  try {
    const raw = hash.slice('#capsule='.length);
    if (!raw || raw.length > 24000) return null;
    const padded = raw.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<TimeCapsulePayload>;
    if (!parsed || parsed.v !== 1 || typeof parsed.title !== 'string') return null;

    const segments = Array.isArray(parsed.segments)
      ? parsed.segments
          .filter(
            (s): s is OpinionSegment =>
              Boolean(s) && typeof s.text === 'string' && typeof s.isSpoiler === 'boolean',
          )
          .slice(0, 24)
      : [];

    const palette = Array.isArray(parsed.palette)
      ? parsed.palette
          .filter(
            (p): p is PaletteSwatch =>
              Boolean(p) &&
              typeof p.hex === 'string' &&
              /^#[0-9a-fA-F]{6}$/.test(p.hex) &&
              typeof p.weight === 'number' &&
              typeof p.family === 'string',
          )
          .slice(0, 5)
      : [];

    return {
      v: 1,
      title: parsed.title.slice(0, 120),
      year: typeof parsed.year === 'string' ? parsed.year.slice(0, 10) : '',
      genre: typeof parsed.genre === 'string' ? parsed.genre.slice(0, 40) : 'Drama',
      director: typeof parsed.director === 'string' ? parsed.director.slice(0, 80) : undefined,
      rating: typeof parsed.rating === 'number' ? Math.max(0.5, Math.min(5, parsed.rating)) : 4,
      favoriteQuote: typeof parsed.favoriteQuote === 'string' ? parsed.favoriteQuote.slice(0, 400) : '',
      moodTag: typeof parsed.moodTag === 'string' ? parsed.moodTag.slice(0, 40) : 'Cozy',
      watchedDate: typeof parsed.watchedDate === 'string' ? parsed.watchedDate.slice(0, 20) : '',
      watchTime: parsed.watchTime,
      weatherNote: typeof parsed.weatherNote === 'string' ? parsed.weatherNote.slice(0, 60) : undefined,
      coverColor:
        typeof parsed.coverColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.coverColor)
          ? parsed.coverColor
          : '#9A4E50',
      spineColor:
        typeof parsed.spineColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.spineColor)
          ? parsed.spineColor
          : '#6E383B',
      accentColor:
        typeof parsed.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.accentColor)
          ? parsed.accentColor
          : '#FFFDF8',
      ownerName: typeof parsed.ownerName === 'string' ? parsed.ownerName.slice(0, 60) : 'A friend',
      posterUrl: isSafeDisplayUrl(parsed.posterUrl) ? parsed.posterUrl : undefined,
      segments,
      palette,
      moodWeights: parsed.moodWeights ?? {nostalgic: 0.25, tense: 0.25, cozy: 0.25, surreal: 0.25},
    };
  } catch {
    return null;
  }
}
