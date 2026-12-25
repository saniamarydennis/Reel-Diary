import {useEffect, useState} from 'react';
import {Coffee} from 'lucide-react';
import {listPublicBooksByOwner} from './services/diaryService';
import {
  loadLocalBooks,
  loadLocalProfile,
  saveLocalBooks,
  saveLocalProfile,
} from './services/localDiaryStore';
import {
  computeDecorationMoodWeights,
  decodeTimeCapsuleHash,
  type TimeCapsulePayload,
} from './services/diaryAnalytics';
import type {
  AppTab,
  DecorationItem,
  MemoriesLayout,
  MemoryItem,
  MovieBook,
  PageTexture,
  PaletteSwatch,
  ShelfDecorId,
  ShelfWood,
  SpineDesign,
  TitleFont,
  UserProfile,
  WatchTime,
} from './types';
import {AddMovieModal} from './components/AddMovieModal';
import {BookCustomizerModal} from './components/BookCustomizerModal';
import {BookModal} from './components/BookModal';
import {BookshelfView} from './components/BookshelfView';
import {DiscoverView} from './components/DiscoverView';
import {ErrorBoundary} from './components/ErrorBoundary';
import {GuideView} from './components/GuideView';
import {PrivacyPolicyView} from './components/PrivacyPolicyView';
import {ProfileView} from './components/ProfileView';
import {
  TERMS_STORAGE_KEY,
  TERMS_VERSION,
  TermsView,
} from './components/TermsView';
import {TimeCapsuleView} from './components/TimeCapsuleView';
import {TopBar} from './components/TopBar';

const FOLLOWING_STORAGE_KEY = 'reel_diary_following_v1';

function readTermsAccepted(): boolean {
  try {
    return window.localStorage.getItem(TERMS_STORAGE_KEY) === TERMS_VERSION;
  } catch {
    return false;
  }
}

function readLocalFollowing(): string[] {
  try {
    const raw = window.localStorage.getItem(FOLLOWING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(() =>
    readTermsAccepted(),
  );
  const [showTermsPage, setShowTermsPage] = useState(false);
  const [showPrivacyPage, setShowPrivacyPage] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('shelf');

  const [books, setBooks] = useState<MovieBook[]>(() => loadLocalBooks());
  const [profile, setProfile] = useState<UserProfile>(() => loadLocalProfile());
  const [followingIds, setFollowingIds] = useState<string[]>(() =>
    readLocalFollowing(),
  );
  const [activeCapsule, setActiveCapsule] = useState<TimeCapsulePayload | null>(() =>
    decodeTimeCapsuleHash(window.location.hash),
  );

  useEffect(() => {
    const syncHash = () => {
      setActiveCapsule(decodeTimeCapsuleHash(window.location.hash));
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  // Friend shelf viewing state
  const [viewingFriend, setViewingFriend] = useState<UserProfile | null>(null);
  const [friendBooks, setFriendBooks] = useState<MovieBook[]>([]);
  const [loadingFriend, setLoadingFriend] = useState(false);

  // Modals
  const [openBookState, setOpenBookState] = useState<{
    book: MovieBook;
    pool: MovieBook[];
    canEdit: boolean;
  } | null>(null);
  const [customizingBook, setCustomizingBook] = useState<MovieBook | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Gentle inline toast
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveLocalBooks(books);
  }, [books]);

  useEffect(() => {
    saveLocalProfile(profile);
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        FOLLOWING_STORAGE_KEY,
        JSON.stringify(followingIds),
      );
    } catch {
      // Ignore storage errors
    }
  }, [followingIds]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  function handleAcceptTerms() {
    try {
      window.localStorage.setItem(TERMS_STORAGE_KEY, TERMS_VERSION);
    } catch {
      // Proceed even if storage is unavailable
    }
    setAcceptedTerms(true);
    setShowTermsPage(false);
  }

  async function handleViewFriendShelf(friend: UserProfile) {
    setViewingFriend(friend);
    setLoadingFriend(true);
    try {
      const pubBooks = await listPublicBooksByOwner(friend.uid);
      setFriendBooks(pubBooks);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not load friend shelf.',
      );
      setFriendBooks([]);
    } finally {
      setLoadingFriend(false);
    }
  }

  // ---- Shelf wood & decor ----
  function handleUpdateShelf(wood: ShelfWood, decor: ShelfDecorId[]) {
    setProfile((prev) => ({...prev, shelfWood: wood, shelfDecor: decor}));
  }

  // ---- Add Movie ----
  async function handleAddMovie(
    input: Omit<MovieBook, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) {
    const newBook: MovieBook = {
      ...input,
      id: `local-book-${Date.now()}`,
      ownerId: profile.uid,
      ownerName: profile.displayName,
      moodWeights: computeDecorationMoodWeights(input.decorations, input.moodTag),
    };
    setBooks((prev) => [newBook, ...prev]);
    showToast(`"${newBook.title}" placed on your shelf.`);
    setActiveTab('shelf');
    setViewingFriend(null);
  }

  // ---- Book Entry Updates ----
  async function handleSaveEntry(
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
  ) {
    setBooks((prev) =>
      prev.map((b) =>
        b.id === bookId
          ? {
              ...b,
              ...updates,
              moodWeights: computeDecorationMoodWeights(b.decorations, updates.moodTag),
            }
          : b,
      ),
    );
    setOpenBookState((prev) =>
      prev && prev.book.id === bookId
        ? {
            ...prev,
            book: {
              ...prev.book,
              ...updates,
              moodWeights: computeDecorationMoodWeights(
                prev.book.decorations,
                updates.moodTag,
              ),
            },
            pool: prev.pool.map((b) =>
              b.id === bookId
                ? {
                    ...b,
                    ...updates,
                    moodWeights: computeDecorationMoodWeights(
                      b.decorations,
                      updates.moodTag,
                    ),
                  }
                : b,
            ),
          }
        : prev,
    );
  }

  // ---- Book Customization (cover, spine, accent, design, font, paper) ----
  async function handleSaveCustomization(
    bookId: string,
    customization: {
      coverColor: string;
      spineColor: string;
      accentColor: string;
      spineDesign: SpineDesign;
      titleFont: TitleFont;
      pageTexture: PageTexture;
      isPublic: boolean;
    },
  ) {
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? {...b, ...customization} : b)),
    );
    setOpenBookState((prev) =>
      prev && prev.book.id === bookId
        ? {
            ...prev,
            book: {...prev.book, ...customization},
            pool: prev.pool.map((b) =>
              b.id === bookId ? {...b, ...customization} : b,
            ),
          }
        : prev,
    );
    showToast('Book binding style saved.');
  }

  // ---- Memories Spread ----
  async function handleSaveMemories(
    bookId: string,
    memories: MemoryItem[],
    memoriesLayout: MemoriesLayout,
    dominantPalette?: PaletteSwatch[],
  ) {
    const patch = (b: MovieBook): MovieBook => ({
      ...b,
      memories,
      memoriesLayout,
      ...(dominantPalette && dominantPalette.length > 0 ? {dominantPalette} : {}),
    });
    setBooks((prev) => prev.map((b) => (b.id === bookId ? patch(b) : b)));
    setOpenBookState((prev) =>
      prev && prev.book.id === bookId
        ? {
            ...prev,
            book: patch(prev.book),
            pool: prev.pool.map((b) => (b.id === bookId ? patch(b) : b)),
          }
        : prev,
    );
    showToast(
      dominantPalette && dominantPalette.length > 0
        ? 'Memories & color palette saved.'
        : 'Memories saved.',
    );
  }

  // ---- Scrapbook Decorations ----
  async function handleSaveDecorations(
    bookId: string,
    decorations: DecorationItem[],
  ) {
    const patch = (b: MovieBook): MovieBook => ({
      ...b,
      decorations,
      moodWeights: computeDecorationMoodWeights(decorations, b.moodTag),
    });
    setBooks((prev) => prev.map((b) => (b.id === bookId ? patch(b) : b)));
    setOpenBookState((prev) =>
      prev && prev.book.id === bookId
        ? {
            ...prev,
            book: patch(prev.book),
            pool: prev.pool.map((b) => (b.id === bookId ? patch(b) : b)),
          }
        : prev,
    );
    showToast('Decorations & mood weights saved.');
  }

  // ---- Delete Book ----
  async function handleDeleteBook(bookId: string) {
    setBooks((prev) => prev.filter((b) => b.id !== bookId));
    showToast('Book removed from shelf.');
  }

  if (activeCapsule) {
    const alreadyLogged = books.some(
      (b) => b.title.trim().toLowerCase() === activeCapsule.title.trim().toLowerCase(),
    );
    return (
      <ErrorBoundary>
        <TimeCapsuleView
          capsule={activeCapsule}
          alreadyLogged={alreadyLogged}
          onLogMyWatch={(rating, note) => {
            if (!alreadyLogged) {
              const loggedBook: MovieBook = {
                id: `local-book-${Date.now()}`,
                ownerId: profile.uid,
                ownerName: profile.displayName,
                title: activeCapsule.title,
                year: activeCapsule.year,
                genre: activeCapsule.genre,
                director: activeCapsule.director,
                posterUrl: activeCapsule.posterUrl || '',
                rating,
                opinion: note,
                favoriteQuote: activeCapsule.favoriteQuote,
                moodTag: activeCapsule.moodTag,
                moodWeights: activeCapsule.moodWeights,
                watchedDate: new Date().toISOString().slice(0, 10),
                watchTime: activeCapsule.watchTime || 'evening',
                weatherNote: activeCapsule.weatherNote,
                watchedWith: '',
                isPublic: true,
                coverColor: activeCapsule.coverColor,
                spineColor: activeCapsule.spineColor,
                accentColor: activeCapsule.accentColor,
                spineDesign: 'classic',
                titleFont: 'fraunces',
                pageTexture: 'cream',
                memories: [],
                memoriesLayout: 'polaroid',
                decorations: [],
                dominantPalette: activeCapsule.palette,
              };
              setBooks((prev) => [loggedBook, ...prev]);
              showToast(`Logged "${activeCapsule.title}" to your shelf & unlocked spoilers.`);
            }
          }}
          onExit={() => {
            window.history.replaceState(
              null,
              '',
              `${window.location.pathname}${window.location.search}`,
            );
            setActiveCapsule(null);
          }}
        />
      </ErrorBoundary>
    );
  }

  if (showPrivacyPage) {
    return (
      <ErrorBoundary>
        <PrivacyPolicyView
          onBack={() => setShowPrivacyPage(false)}
          onOpenTerms={() => {
            setShowPrivacyPage(false);
            if (acceptedTerms) setShowTermsPage(true);
          }}
        />
      </ErrorBoundary>
    );
  }

  if (!acceptedTerms) {
    return (
      <ErrorBoundary>
        <TermsView
          mode="gate"
          onAccept={handleAcceptTerms}
          onOpenPrivacy={() => setShowPrivacyPage(true)}
        />
      </ErrorBoundary>
    );
  }

  if (showTermsPage) {
    return (
      <ErrorBoundary>
        <TermsView
          mode="view"
          onBack={() => setShowTermsPage(false)}
          onOpenPrivacy={() => {
            setShowTermsPage(false);
            setShowPrivacyPage(true);
          }}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col">
        <TopBar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setViewingFriend(null);
            setActiveTab(tab);
          }}
          user={profile}
          onAddMovie={() => setShowAddModal(true)}
        />

        <main className="flex-1">
          {activeTab === 'shelf' ? (
            <BookshelfView
              books={books}
              profile={profile}
              isOwner={true}
              onOpenBook={(book) =>
                setOpenBookState({
                  book,
                  pool: books,
                  canEdit: true,
                })
              }
              onCustomizeBook={(book) => setCustomizingBook(book)}
              onAddMovie={() => setShowAddModal(true)}
              onUpdateShelf={handleUpdateShelf}
            />
          ) : activeTab === 'discover' ? (
            viewingFriend ? (
              <BookshelfView
                books={friendBooks}
                profile={viewingFriend}
                isOwner={false}
                loading={loadingFriend}
                onBackFromFriend={() => setViewingFriend(null)}
                onOpenBook={(book) =>
                  setOpenBookState({
                    book,
                    pool: friendBooks,
                    canEdit: false,
                  })
                }
              />
            ) : (
              <DiscoverView
                currentUserId={profile.uid}
                followingIds={followingIds}
                onFollowingChange={setFollowingIds}
                onViewFriendShelf={handleViewFriendShelf}
                onOpenPublicBook={(book, pool) =>
                  setOpenBookState({
                    book,
                    pool,
                    canEdit: false,
                  })
                }
              />
            )
          ) : activeTab === 'profile' ? (
            <ProfileView
              profile={profile}
              books={books}
              followingCount={followingIds.length}
              onProfileUpdated={(next) => setProfile(next)}
            />
          ) : (
            <GuideView />
          )}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-[#E2D6C7]/70 pt-5 pb-20 md:pb-6 px-4 text-center text-xs text-[#6B5B53] flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5">
          <span>Reel Diary — Every film kept like a well-loved book.</span>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={() => setShowTermsPage(true)}
              className="underline decoration-[#D6C7B5] underline-offset-4 hover:text-[#2F2520] hover:decoration-[#9A4E50] cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={() => setShowPrivacyPage(true)}
              className="underline decoration-[#D6C7B5] underline-offset-4 hover:text-[#2F2520] hover:decoration-[#9A4E50] cursor-pointer"
            >
              Privacy Policy
            </button>
            <a
              href="https://buymeacoffee.com/sancodev"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[34px] rounded-xl bg-[#F2D16B] hover:bg-[#E7C254] text-[#2F2520] border border-[#D4B04B] font-medium shadow-xs transition-colors whitespace-nowrap"
            >
              <Coffee className="w-3.5 h-3.5 shrink-0" />
              <span>Buy me a coffee</span>
            </a>
          </div>
        </footer>

        {/* Open Book Page-Flip Modal */}
        {openBookState && (
          <BookModal
            book={openBookState.book}
            allBooks={openBookState.pool}
            canEdit={openBookState.canEdit}
            onClose={() => setOpenBookState(null)}
            onSwitchBook={(book) =>
              setOpenBookState((prev) => (prev ? {...prev, book} : null))
            }
            onCustomizeBook={(book) => setCustomizingBook(book)}
            onSaveEntry={handleSaveEntry}
            onSaveMemories={handleSaveMemories}
            onSaveDecorations={handleSaveDecorations}
            onDeleteBook={handleDeleteBook}
          />
        )}

        {/* Book Customizer Modal */}
        {customizingBook && (
          <BookCustomizerModal
            book={customizingBook}
            onClose={() => setCustomizingBook(null)}
            onSave={handleSaveCustomization}
          />
        )}

        {/* Add Movie Modal (with TMDB Search + Manual) */}
        {showAddModal && (
          <AddMovieModal
            ownerName={profile.displayName}
            onClose={() => setShowAddModal(false)}
            onAdd={handleAddMovie}
          />
        )}

        {/* Subtle Paper Toast Notification */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[80] px-4 py-2.5 rounded-xl bg-[#2F2520] text-[#FFFDF9] text-xs font-medium shadow-lg whitespace-nowrap"
          >
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
