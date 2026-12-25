export type SpineDesign =
  | 'classic'
  | 'linen'
  | 'banded'
  | 'botanical'
  | 'minimal'
  | 'gilded';

export type TitleFont =
  | 'caveat'
  | 'patrick'
  | 'playfair'
  | 'fraunces'
  | 'dm-sans';

export type PageTexture = 'cream' | 'blush' | 'sage' | 'grid' | 'lined';

export type ShelfWood =
  | 'honey-oak'
  | 'warm-walnut'
  | 'whitewash'
  | 'rosewood'
  | 'sage-painted';

export type ShelfDecorId =
  | 'fairy-lights'
  | 'potted-fern'
  | 'trailing-ivy'
  | 'cactus'
  | 'vintage-camera'
  | 'tea-cup'
  | 'candle'
  | 'sleepy-cat'
  | 'vinyl-stack'
  | 'wildflowers';

export type MemoryKind =
  | 'favorite-scene'
  | 'title-card'
  | 'poster'
  | 'my-photo'
  | 'screenshot';

export type MemoriesLayout = 'polaroid' | 'collage';

export type DecorationType = 'washi' | 'sticker' | 'star' | 'doodle' | 'note';

export interface MemoryItem {
  id: string;
  url: string;
  caption: string;
  kind: MemoryKind;
  timestampNote?: string;
  x: number;
  y: number;
  rotation: number;
}

export interface DecorationItem {
  id: string;
  type: DecorationType;
  kind: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  color: string;
  text?: string;
  font?: 'caveat' | 'patrick';
}

export type MoodAxis = 'nostalgic' | 'tense' | 'cozy' | 'surreal';

export interface MoodWeights {
  nostalgic: number;
  tense: number;
  cozy: number;
  surreal: number;
}

export type WatchTime = 'morning' | 'afternoon' | 'evening' | 'late-night';

export interface PaletteSwatch {
  hex: string;
  weight: number;
  family: string;
  mood: string;
}

export interface MovieBook {
  id: string;
  ownerId: string;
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
  moodWeights?: MoodWeights;
  watchedDate: string;
  watchTime?: WatchTime;
  weatherNote?: string;
  watchedWith: string;
  isPublic: boolean;
  coverColor: string;
  spineColor: string;
  accentColor: string;
  spineDesign: SpineDesign;
  titleFont: TitleFont;
  pageTexture: PageTexture;
  memories: MemoryItem[];
  memoriesLayout: MemoriesLayout;
  decorations: DecorationItem[];
  dominantPalette?: PaletteSwatch[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const WATCH_TIME_OPTIONS: {id: WatchTime; label: string}[] = [
  {id: 'morning', label: 'Morning'},
  {id: 'afternoon', label: 'Afternoon'},
  {id: 'evening', label: 'Evening'},
  {id: 'late-night', label: 'Late night'},
];

export const WEATHER_NOTE_OPTIONS = [
  'Rainy night',
  'Sunny afternoon',
  'Overcast',
  'Snowy evening',
  'Warm dusk',
  'Foggy morning',
  'Clear starlight',
] as const;

export interface UserProfile {
  uid: string;
  displayName: string;
  handle: string;
  bio: string;
  avatarUrl: string;
  favoriteGenres: string[];
  shelfWood: ShelfWood;
  shelfDecor: ShelfDecorId[];
  isPublicProfile: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AppTab = 'shelf' | 'discover' | 'profile' | 'guide';

export const GENRES = [
  'Drama',
  'Romance',
  'Comedy',
  'Sci-Fi',
  'Horror',
  'Fantasy',
  'Animation',
  'Mystery',
  'Thriller',
  'Documentary',
  'Adventure',
  'Indie',
] as const;

export const MOOD_TAGS = [
  'Cozy',
  'Heartwarming',
  'Nostalgic',
  'Dreamy',
  'Bittersweet',
  'Wistful',
  'Joyful',
  'Eerie',
  'Reflective',
  'Comfort Watch',
  'Thrilling',
  'Quiet',
] as const;

export const MEMORY_KIND_LABELS: Record<MemoryKind, string> = {
  'favorite-scene': 'Favorite scene',
  'title-card': 'Title card',
  poster: 'Movie poster',
  'my-photo': 'My photo',
  screenshot: 'Screenshot',
};

export const SHELF_WOOD_OPTIONS: {
  id: ShelfWood;
  label: string;
  swatch: string;
}[] = [
  {id: 'honey-oak', label: 'Honey Oak', swatch: '#BA8A58'},
  {id: 'warm-walnut', label: 'Warm Walnut', swatch: '#654330'},
  {id: 'whitewash', label: 'Whitewash', swatch: '#E2D7C7'},
  {id: 'rosewood', label: 'Rosewood', swatch: '#784745'},
  {id: 'sage-painted', label: 'Painted Sage', swatch: '#8EA08A'},
];

export const SHELF_DECOR_OPTIONS: {id: ShelfDecorId; label: string}[] = [
  {id: 'fairy-lights', label: 'Fairy Lights'},
  {id: 'potted-fern', label: 'Potted Fern'},
  {id: 'trailing-ivy', label: 'Trailing Ivy'},
  {id: 'cactus', label: 'Desert Cactus'},
  {id: 'vintage-camera', label: 'Film Camera'},
  {id: 'tea-cup', label: 'Tea Cup'},
  {id: 'candle', label: 'Warm Candle'},
  {id: 'sleepy-cat', label: 'Sleepy Cat'},
  {id: 'vinyl-stack', label: 'Vinyl Stack'},
  {id: 'wildflowers', label: 'Wildflowers'},
];

export const SPINE_DESIGN_OPTIONS: {
  id: SpineDesign;
  label: string;
  description: string;
}[] = [
  {id: 'classic', label: 'Classic Frame', description: 'Top and bottom ruled lines'},
  {id: 'linen', label: 'Woven Linen', description: 'Soft cloth grain texture'},
  {id: 'banded', label: 'Raised Bands', description: 'Heirloom ribbed ridges'},
  {id: 'botanical', label: 'Botanical', description: 'Delicate leaf sprig emblem'},
  {id: 'minimal', label: 'Minimal', description: 'Clean modern spine'},
  {id: 'gilded', label: 'Gilded Foil', description: 'Double-ruled vintage trim'},
];

export const TITLE_FONT_OPTIONS: {
  id: TitleFont;
  label: string;
  className: string;
}[] = [
  {id: 'fraunces', label: 'Fraunces', className: 'book-font-fraunces'},
  {id: 'playfair', label: 'Playfair Display', className: 'book-font-playfair'},
  {id: 'caveat', label: 'Caveat', className: 'book-font-caveat'},
  {id: 'patrick', label: 'Patrick Hand', className: 'book-font-patrick'},
  {id: 'dm-sans', label: 'DM Sans', className: 'book-font-dm-sans'},
];

export const PAGE_TEXTURE_OPTIONS: {
  id: PageTexture;
  label: string;
  swatch: string;
}[] = [
  {id: 'cream', label: 'Warm Cream', swatch: '#FFFDF8'},
  {id: 'blush', label: 'Dusty Blush', swatch: '#FDF5F3'},
  {id: 'sage', label: 'Soft Sage', swatch: '#F4F7F2'},
  {id: 'grid', label: 'Dot Grid', swatch: '#F6F0E6'},
  {id: 'lined', label: 'Ruled Paper', swatch: '#FFF8F3'},
];

export const COVER_SWATCHES = [
  {label: 'Dusty Rose', cover: '#C98A8B', spine: '#A76A6C', accent: '#FFFDF8'},
  {label: 'Deep Rose', cover: '#8E4B4E', spine: '#6E383B', accent: '#F9EBD9'},
  {label: 'Sage Leaf', cover: '#7F9680', spine: '#5F7460', accent: '#FFFDF8'},
  {label: 'Forest Moss', cover: '#4E6350', spine: '#3B4D3D', accent: '#F2E7CE'},
  {label: 'Warm Cream', cover: '#EADCC9', spine: '#CEBCA6', accent: '#4A3931'},
  {label: 'Honey Ochre', cover: '#C99A5B', spine: '#A87C44', accent: '#FFFDF8'},
  {label: 'Slate Blue', cover: '#6E8294', spine: '#526576', accent: '#FFFDF8'},
  {label: 'Cocoa Plum', cover: '#6E555A', spine: '#523F43', accent: '#F7E7DF'},
  {label: 'Terracotta', cover: '#B97862', spine: '#955C48', accent: '#FFFDF8'},
  {label: 'Buttercup', cover: '#D9C08B', spine: '#B89E68', accent: '#3D3028'},
];

export const WASHI_PATTERNS: {
  id: string;
  label: string;
  background: string;
}[] = [
  {
    id: 'rose-stripe',
    label: 'Rose Stripe',
    background:
      'repeating-linear-gradient(45deg, rgba(201,138,139,0.72), rgba(201,138,139,0.72) 6px, rgba(245,230,228,0.85) 6px, rgba(245,230,228,0.85) 12px)',
  },
  {
    id: 'sage-grid',
    label: 'Sage Gingham',
    background:
      'linear-gradient(90deg, rgba(139,163,140,0.45) 50%, transparent 50%), linear-gradient(rgba(139,163,140,0.45) 50%, rgba(231,238,230,0.85) 50%)',
  },
  {
    id: 'butter-dots',
    label: 'Cream Dots',
    background:
      'radial-gradient(rgba(184,138,88,0.58) 2px, transparent 2px), rgba(247,236,214,0.88)',
  },
  {
    id: 'lavender-wash',
    label: 'Dusk Mist',
    background:
      'repeating-linear-gradient(120deg, rgba(138,150,172,0.55), rgba(138,150,172,0.55) 8px, rgba(233,237,242,0.82) 8px, rgba(233,237,242,0.82) 14px)',
  },
  {
    id: 'kraft-solid',
    label: 'Kraft Paper',
    background: 'rgba(196,166,132,0.78)',
  },
];

export const STICKER_OPTIONS: {id: string; label: string}[] = [
  {id: 'ticket', label: 'Ticket Stub'},
  {id: 'clapper', label: 'Clapperboard'},
  {id: 'popcorn', label: 'Popcorn'},
  {id: 'heart', label: 'Heart'},
  {id: 'moon', label: 'Crescent Moon'},
  {id: 'film-reel', label: 'Film Reel'},
  {id: 'daisy', label: 'Daisy'},
  {id: 'sparkle', label: 'Starburst'},
  {id: 'ribbon', label: 'Ribbon Bow'},
  {id: 'teacup', label: 'Tea Cup'},
];

export const DOODLE_OPTIONS: {id: string; label: string}[] = [
  {id: 'swirl', label: 'Swirl'},
  {id: 'underline', label: 'Squiggle'},
  {id: 'arrow', label: 'Curved Arrow'},
  {id: 'burst', label: 'Burst Lines'},
  {id: 'hearts', label: 'Tiny Hearts'},
  {id: 'bracket', label: 'Margin Loop'},
];

export function fontClassFor(font: TitleFont): string {
  switch (font) {
    case 'caveat':
      return 'book-font-caveat';
    case 'patrick':
      return 'book-font-patrick';
    case 'playfair':
      return 'book-font-playfair';
    case 'fraunces':
      return 'book-font-fraunces';
    case 'dm-sans':
      return 'book-font-dm-sans';
  }
}

export function isValidHexColor(val: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(val);
}

export function getBookTitlePaletteSuggestion(genre: string): {
  coverColor: string;
  spineColor: string;
  accentColor: string;
} {
  const g = genre.toLowerCase();
  if (g.includes('romance')) {
    return {coverColor: '#C98A8B', spineColor: '#A76A6C', accentColor: '#FFFDF8'};
  }
  if (g.includes('sci-fi') || g.includes('mystery')) {
    return {coverColor: '#6E8294', spineColor: '#526576', accentColor: '#FFFDF8'};
  }
  if (g.includes('horror') || g.includes('thriller')) {
    return {coverColor: '#6E555A', spineColor: '#523F43', accentColor: '#F7E7DF'};
  }
  if (g.includes('fantasy') || g.includes('animation') || g.includes('adventure')) {
    return {coverColor: '#7F9680', spineColor: '#5F7460', accentColor: '#FFFDF8'};
  }
  if (g.includes('comedy')) {
    return {coverColor: '#C99A5B', spineColor: '#A87C44', accentColor: '#FFFDF8'};
  }
  return {coverColor: '#8E4B4E', spineColor: '#6E383B', accentColor: '#F9EBD9'};
}
