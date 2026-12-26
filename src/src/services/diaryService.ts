import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {getDownloadURL, ref, uploadBytes} from 'firebase/storage';
import {auth, db, handleFirestoreError, OperationType, storage} from '../firebase';
import {STARTER_BOOKS_DATA, COZY_AVATAR_URL} from '../data/showcaseBooks';

function requireDb() {
  if (!db) {
    throw new Error('Cloud Discover is offline in this build. Your local shelf still works.');
  }
  return db;
}

function requireAuth() {
  if (!auth) {
    throw new Error('Cloud sync is not configured for this build.');
  }
  return auth;
}

function requireStorage() {
  if (!storage) {
    throw new Error('Cloud storage is not configured for this build.');
  }
  return storage;
}
import {
  isValidHexColor,
  type DecorationItem,
  type MemoriesLayout,
  type MemoryItem,
  type MovieBook,
  type PageTexture,
  type ShelfDecorId,
  type ShelfWood,
  type SpineDesign,
  type TitleFont,
  type UserProfile,
} from '../types';

function clampStr(val: string | undefined, max: number): string {
  return String(val ?? '').trim().slice(0, max);
}

function sanitizeHandle(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28);
  return cleaned.length >= 2 ? cleaned : `reader-${Math.floor(Math.random() * 900 + 100)}`;
}

function sanitizeUrl(url: string | undefined, max = 600): string {
  const val = String(url ?? '').trim();
  if (!val) return '';
  if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/')) {
    return val.slice(0, max);
  }
  return '';
}

function sanitizeMemories(items: MemoryItem[]): MemoryItem[] {
  return items.slice(0, 12).map((item) => ({
    id: String(item.id).slice(0, 64),
    url: sanitizeUrl(item.url, 600),
    caption: clampStr(item.caption, 180),
    kind: item.kind,
    timestampNote: clampStr(item.timestampNote, 32),
    x: Number.isFinite(item.x) ? Math.max(0, Math.min(92, Math.round(item.x * 10) / 10)) : 10,
    y: Number.isFinite(item.y) ? Math.max(0, Math.min(92, Math.round(item.y * 10) / 10)) : 10,
    rotation: Number.isFinite(item.rotation)
      ? Math.max(-25, Math.min(25, Math.round(item.rotation * 10) / 10))
      : 0,
  })).filter((m) => m.url.length > 0);
}

function sanitizeDecorations(items: DecorationItem[]): DecorationItem[] {
  return items.slice(0, 30).map((item) => ({
    id: String(item.id).slice(0, 64),
    type: item.type,
    kind: clampStr(item.kind, 40) || 'star',
    x: Number.isFinite(item.x) ? Math.max(0, Math.min(95, Math.round(item.x * 10) / 10)) : 20,
    y: Number.isFinite(item.y) ? Math.max(0, Math.min(95, Math.round(item.y * 10) / 10)) : 20,
    rotation: Number.isFinite(item.rotation)
      ? Math.max(-180, Math.min(180, Math.round(item.rotation)))
      : 0,
    scale: Number.isFinite(item.scale)
      ? Math.max(0.5, Math.min(2.2, Math.round(item.scale * 100) / 100))
      : 1,
    color: isValidHexColor(item.color) ? item.color : '#9A4E50',
    ...(item.text !== undefined ? {text: clampStr(item.text, 120)} : {}),
    ...(item.font !== undefined ? {font: item.font} : {}),
  }));
}

export async function ensureUserProfile(
  uid: string,
  displayName?: string | null,
  photoURL?: string | null,
): Promise<UserProfile> {
  const path = `users/${uid}`;
  try {
    const database = requireDb();
    const snap = await getDoc(doc(database, 'users', uid));
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const baseName = clampStr(displayName || 'Film Lover', 60) || 'Film Lover';
    const handle = sanitizeHandle(`${baseName}-${uid.slice(0, 4)}`);
    const newProfile: UserProfile = {
      uid,
      displayName: baseName,
      handle,
      bio: 'Collecting quiet moments, comfort films, and favorite quotes one page at a time.',
      avatarUrl: sanitizeUrl(photoURL || COZY_AVATAR_URL, 600),
      favoriteGenres: ['Drama', 'Romance', 'Animation'],
      shelfWood: 'honey-oak',
      shelfDecor: ['fairy-lights', 'potted-fern', 'tea-cup'],
      isPublicProfile: true,
    };

    await setDoc(doc(database, 'users', uid), {
      ...newProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newProfile;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const snap = await getDoc(doc(requireDb(), 'users', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}`);
  }
}

export async function updateUserProfileDetails(
  uid: string,
  updates: {
    displayName: string;
    handle: string;
    bio: string;
    avatarUrl: string;
    favoriteGenres: string[];
    isPublicProfile: boolean;
  },
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(requireDb(), 'users', uid), {
      displayName: clampStr(updates.displayName, 60) || 'Film Lover',
      handle: sanitizeHandle(updates.handle),
      bio: clampStr(updates.bio, 280),
      avatarUrl: sanitizeUrl(updates.avatarUrl, 600),
      favoriteGenres: updates.favoriteGenres.slice(0, 5).map((g) => clampStr(g, 40)),
      isPublicProfile: Boolean(updates.isPublicProfile),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateShelfAppearance(
  uid: string,
  shelfWood: ShelfWood,
  shelfDecor: ShelfDecorId[],
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(requireDb(), 'users', uid), {
      shelfWood,
      shelfDecor: shelfDecor.slice(0, 12),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function listMyBooks(uid: string): Promise<MovieBook[]> {
  try {
    const q = query(
      collection(requireDb(), 'books'),
      where('ownerId', '==', uid),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<MovieBook, 'id'>)}));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'books');
  }
}

export async function listPublicBooksByOwner(ownerId: string): Promise<MovieBook[]> {
  if (!db) return [];
  try {
    const q = query(
      collection(db, 'books'),
      where('ownerId', '==', ownerId),
      where('isPublic', '==', true),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<MovieBook, 'id'>)}));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'books');
  }
}

export async function listPublicProfiles(): Promise<UserProfile[]> {
  if (!db) return [];
  try {
    const q = query(
      collection(db, 'users'),
      where('isPublicProfile', '==', true),
      limit(40),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

export async function listRecentPublicBooks(): Promise<MovieBook[]> {
  if (!db) return [];
  try {
    const q = query(
      collection(db, 'books'),
      where('isPublic', '==', true),
      limit(40),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<MovieBook, 'id'>)}));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'books');
  }
}

export async function createMovieBook(
  input: Omit<MovieBook, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<MovieBook> {
  const uid = requireAuth().currentUser?.uid;
  if (!uid) throw new Error('Please sign in first to add movies to your shelf.');

  const payload: Record<string, unknown> = {
    ownerId: uid,
    ownerName: clampStr(input.ownerName, 60) || 'Film Lover',
    title: clampStr(input.title, 120),
    year: clampStr(input.year, 10),
    genre: clampStr(input.genre, 40) || 'Drama',
    posterUrl: sanitizeUrl(input.posterUrl, 600),
    rating: Math.max(0.5, Math.min(5, Number(input.rating) || 4)),
    opinion: clampStr(input.opinion, 4000),
    favoriteQuote: clampStr(input.favoriteQuote, 500),
    moodTag: clampStr(input.moodTag, 40),
    watchedDate: clampStr(input.watchedDate, 20),
    watchedWith: clampStr(input.watchedWith, 100),
    isPublic: Boolean(input.isPublic),
    coverColor: isValidHexColor(input.coverColor) ? input.coverColor : '#C98A8B',
    spineColor: isValidHexColor(input.spineColor) ? input.spineColor : '#A76A6C',
    accentColor: isValidHexColor(input.accentColor) ? input.accentColor : '#FFFDF8',
    spineDesign: input.spineDesign,
    titleFont: input.titleFont,
    pageTexture: input.pageTexture,
    memories: sanitizeMemories(input.memories),
    memoriesLayout: input.memoriesLayout,
    decorations: sanitizeDecorations(input.decorations),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (typeof input.tmdbId === 'number' && input.tmdbId >= 0) {
    payload.tmdbId = input.tmdbId;
  }

  try {
    const refDoc = await addDoc(collection(requireDb(), 'books'), payload);
    return {
      ...(payload as Omit<MovieBook, 'id'>),
      id: refDoc.id,
      ownerId: uid,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'books');
  }
}

export async function updateBookEntry(
  bookId: string,
  updates: {
    ownerName: string;
    title: string;
    year: string;
    genre: string;
    tmdbId?: number;
    posterUrl: string;
    rating: number;
    opinion: string;
    favoriteQuote: string;
    moodTag: string;
    watchedDate: string;
    watchedWith: string;
    isPublic: boolean;
  },
): Promise<void> {
  const payload: Record<string, unknown> = {
    ownerName: clampStr(updates.ownerName, 60) || 'Film Lover',
    title: clampStr(updates.title, 120),
    year: clampStr(updates.year, 10),
    genre: clampStr(updates.genre, 40) || 'Drama',
    posterUrl: sanitizeUrl(updates.posterUrl, 600),
    rating: Math.max(0.5, Math.min(5, Number(updates.rating) || 4)),
    opinion: clampStr(updates.opinion, 4000),
    favoriteQuote: clampStr(updates.favoriteQuote, 500),
    moodTag: clampStr(updates.moodTag, 40),
    watchedDate: clampStr(updates.watchedDate, 20),
    watchedWith: clampStr(updates.watchedWith, 100),
    isPublic: Boolean(updates.isPublic),
    updatedAt: serverTimestamp(),
  };
  if (typeof updates.tmdbId === 'number' && updates.tmdbId >= 0) {
    payload.tmdbId = updates.tmdbId;
  }
  try {
    await updateDoc(doc(requireDb(), 'books', bookId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `books/${bookId}`);
  }
}

export async function updateBookCustomization(
  bookId: string,
  customization: {
    coverColor: string;
    spineColor: string;
    accentColor: string;
    spineDesign: SpineDesign;
    titleFont: TitleFont;
    pageTexture: PageTexture;
    isPublic?: boolean;
  },
): Promise<void> {
  const payload: Record<string, unknown> = {
    coverColor: isValidHexColor(customization.coverColor)
      ? customization.coverColor
      : '#C98A8B',
    spineColor: isValidHexColor(customization.spineColor)
      ? customization.spineColor
      : '#A76A6C',
    accentColor: isValidHexColor(customization.accentColor)
      ? customization.accentColor
      : '#FFFDF8',
    spineDesign: customization.spineDesign,
    titleFont: customization.titleFont,
    pageTexture: customization.pageTexture,
    updatedAt: serverTimestamp(),
  };
  if (typeof customization.isPublic === 'boolean') {
    payload.isPublic = customization.isPublic;
  }
  try {
    await updateDoc(doc(requireDb(), 'books', bookId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `books/${bookId}`);
  }
}

export async function updateBookMemories(
  bookId: string,
  memories: MemoryItem[],
  memoriesLayout: MemoriesLayout,
): Promise<void> {
  try {
    await updateDoc(doc(requireDb(), 'books', bookId), {
      memories: sanitizeMemories(memories),
      memoriesLayout,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `books/${bookId}`);
  }
}

export async function updateBookDecorations(
  bookId: string,
  decorations: DecorationItem[],
): Promise<void> {
  try {
    await updateDoc(doc(requireDb(), 'books', bookId), {
      decorations: sanitizeDecorations(decorations),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `books/${bookId}`);
  }
}

export async function deleteMovieBook(bookId: string): Promise<void> {
  try {
    await deleteDoc(doc(requireDb(), 'books', bookId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `books/${bookId}`);
  }
}

export async function seedStarterBooksForUser(
  ownerName: string,
): Promise<MovieBook[]> {
  const uid = requireAuth().currentUser?.uid;
  if (!uid) throw new Error('Please sign in first.');

  const database = requireDb();
  const batch = writeBatch(database);
  const created: MovieBook[] = [];
  for (const starter of STARTER_BOOKS_DATA) {
    const newRef = doc(collection(database, 'books'));
    const data = {
      ...starter,
      ownerId: uid,
      ownerName: clampStr(ownerName, 60) || 'Film Lover',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    batch.set(newRef, data);
    created.push({...starter, id: newRef.id, ownerId: uid, ownerName});
  }

  try {
    await batch.commit();
    return created;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'books');
  }
}

// ---- Social Follows ----
export async function listMyFollowingIds(uid: string): Promise<string[]> {
  try {
    const q = query(
      collection(requireDb(), 'follows'),
      where('followerId', '==', uid),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().followingId));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'follows');
  }
}

export async function listMyFollowerIds(uid: string): Promise<string[]> {
  try {
    const q = query(
      collection(requireDb(), 'follows'),
      where('followingId', '==', uid),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().followerId));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'follows');
  }
}

export async function followUser(targetUid: string): Promise<void> {
  const uid = requireAuth().currentUser?.uid;
  if (!uid || uid === targetUid) return;
  const followId = `${uid}_${targetUid}`;
  try {
    await setDoc(doc(requireDb(), 'follows', followId), {
      followerId: uid,
      followingId: targetUid,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `follows/${followId}`);
  }
}

export async function unfollowUser(targetUid: string): Promise<void> {
  const uid = requireAuth().currentUser?.uid;
  if (!uid || uid === targetUid) return;
  const followId = `${uid}_${targetUid}`;
  try {
    await deleteDoc(doc(requireDb(), 'follows', followId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `follows/${followId}`);
  }
}

// ---- Firebase Storage Image Uploads ----
export async function uploadBookMemoryImage(
  bookId: string,
  file: File,
): Promise<string> {
  const uid = requireAuth().currentUser?.uid;
  if (!uid) throw new Error('Sign in with Google to upload photos to cloud storage.');
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, or WebP).');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Images must be smaller than 8 MB.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  const storageRef = ref(
    requireStorage(),
    `users/${uid}/books/${bookId}/memories/${Date.now()}_${safeName}`,
  );
  await uploadBytes(storageRef, file, {contentType: file.type});
  return getDownloadURL(storageRef);
}

export async function uploadAvatarImage(file: File): Promise<string> {
  const uid = requireAuth().currentUser?.uid;
  if (!uid) throw new Error('Sign in with Google to upload an avatar.');
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Avatar image must be smaller than 5 MB.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  const storageRef = ref(requireStorage(), `users/${uid}/avatar/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file, {contentType: file.type});
  return getDownloadURL(storageRef);
}

// ---- Taste Summary helper ----
export interface TasteSummary {
  totalBooks: number;
  publicBooks: number;
  averageRating: number;
  topGenres: {genre: string; count: number; percent: number}[];
  topMood: string;
}

export function computeTasteSummary(books: MovieBook[]): TasteSummary {
  if (books.length === 0) {
    return {
      totalBooks: 0,
      publicBooks: 0,
      averageRating: 0,
      topGenres: [],
      topMood: 'None yet',
    };
  }
  const genreCounts = new Map<string, number>();
  const moodCounts = new Map<string, number>();
  let sum = 0;
  let pub = 0;

  for (const book of books) {
    sum += Number(book.rating) || 0;
    if (book.isPublic) pub += 1;
    genreCounts.set(book.genre, (genreCounts.get(book.genre) || 0) + 1);
    if (book.moodTag) {
      moodCounts.set(book.moodTag, (moodCounts.get(book.moodTag) || 0) + 1);
    }
  }

  const topGenres = Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([genre, count]) => ({
      genre,
      count,
      percent: Math.round((count / books.length) * 100),
    }));

  const topMood =
    Array.from(moodCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    'Varied';

  return {
    totalBooks: books.length,
    publicBooks: pub,
    averageRating: Math.round((sum / books.length) * 10) / 10,
    topGenres,
    topMood,
  };
}
