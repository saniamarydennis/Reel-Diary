import {useEffect, useMemo, useState} from 'react';
import {BookOpen, Search, UserCheck, UserPlus} from 'lucide-react';
import {
  listPublicProfiles,
  listRecentPublicBooks,
} from '../services/diaryService';
import type {MovieBook, UserProfile} from '../types';
import {BookCoverCard} from './BookSpineAndCover';

interface DiscoverViewProps {
  currentUserId: string | null;
  followingIds: string[];
  onFollowingChange: (nextIds: string[]) => void;
  onViewFriendShelf: (profile: UserProfile) => void;
  onOpenPublicBook: (book: MovieBook, pool: MovieBook[]) => void;
}

export function DiscoverView({
  currentUserId,
  followingIds,
  onFollowingChange,
  onViewFriendShelf,
  onOpenPublicBook,
}: DiscoverViewProps) {
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [publicBooks, setPublicBooks] = useState<MovieBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setProfiles([]);
        setPublicBooks([]);
        setError(
          'You appear to be offline. Community shelves will load when you reconnect—your own shelf is saved on this device.',
        );
        setLoading(false);
        return;
      }
      try {
        const [p, b] = await Promise.all([
          listPublicProfiles(),
          listRecentPublicBooks(),
        ]);
        if (!active) return;
        setProfiles(p);
        setPublicBooks(b);
      } catch {
        if (!active) return;
        setProfiles([]);
        setPublicBooks([]);
        setError(
          'Community shelves could not be reached right now. Your personal bookshelf and memories remain saved in your browser.',
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles
      .filter((p) => p.uid !== currentUserId)
      .filter((p) => {
        if (!q) return true;
        return (
          p.displayName.toLowerCase().includes(q) ||
          p.handle.toLowerCase().includes(q) ||
          p.bio.toLowerCase().includes(q) ||
          p.favoriteGenres.some((g) => g.toLowerCase().includes(q))
        );
      });
  }, [profiles, currentUserId, search]);

  function toggleFollow(targetUid: string) {
    if (followingIds.includes(targetUid)) {
      onFollowingChange(followingIds.filter((id) => id !== targetUid));
    } else {
      onFollowingChange([...followingIds, targetUid]);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-9 pb-24 md:pb-14 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-xl">
          <h1 className="book-font-fraunces text-3xl sm:text-4xl font-semibold text-[#2F2520] tracking-tight">
            Discover Shelves
          </h1>
          <p className="mt-1.5 text-sm text-[#6B5B53]">
            Follow friends, browse their favorite genres, and flip through public movie journals.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#6B5B53] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search people or favorite genres..."
            className="w-full pl-10 pr-4 py-2.5 min-h-[42px] rounded-xl bg-[#FFFDF9] border border-[#E2D6C7] text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50]"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FBEAEA] border border-[#E5B8B8] px-4 py-3 text-xs text-[#8A2E32]">
          {error}
        </div>
      )}

      {/* Community Shelves Grid */}
      <section className="space-y-4">
        <h2 className="book-font-fraunces text-xl font-semibold text-[#2F2520]">
          Public Members
        </h2>

        {loading ? (
          <p className="text-sm text-[#6B5B53] py-6">Gathering shelves...</p>
        ) : filteredProfiles.length === 0 ? (
          <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-8 text-center text-sm text-[#6B5B53]">
            No public community shelves found yet. Your own movies and edits are saved right on your shelf!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProfiles.map((member) => {
              const isFollowing = followingIds.includes(member.uid);
              return (
                <article
                  key={member.uid}
                  className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-5 flex flex-col gap-4 shadow-[0_10px_24px_-18px_rgba(47,37,32,0.2)]"
                >
                  <div className="flex items-start gap-3.5">
                    {member.avatarUrl ? (
                      <img
                        src={member.avatarUrl}
                        alt={member.displayName}
                        referrerPolicy="no-referrer"
                        className="w-13 h-13 rounded-full object-cover border border-[#E2D6C7] shrink-0"
                      />
                    ) : (
                      <div className="w-13 h-13 rounded-full bg-[#F5E6E4] text-[#9A4E50] font-semibold flex items-center justify-center shrink-0">
                        {member.displayName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-[#2F2520] truncate">
                        {member.displayName}
                      </h3>
                      <p className="text-xs text-[#6B5B53] truncate">
                        @{member.handle}
                      </p>
                      {member.favoriteGenres.length > 0 && (
                        <p className="text-xs text-[#4B664D] mt-1 truncate">
                          {member.favoriteGenres.slice(0, 3).join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>

                  {member.bio && (
                    <p className="text-xs text-[#6B5B53] leading-relaxed line-clamp-2">
                      {member.bio}
                    </p>
                  )}

                  <div className="flex items-center gap-2 mt-auto pt-2 border-t border-[#E2D6C7]/70">
                    <button
                      type="button"
                      onClick={() => onViewFriendShelf(member)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-[#FAF5EC] hover:bg-[#F2EAE0] border border-[#E2D6C7] text-xs font-medium text-[#2F2520] cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      View Shelf
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFollow(member.uid)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                        isFollowing
                          ? 'bg-[#E7EEE6] text-[#2F2520] border border-[#4B664D]/40'
                          : 'bg-[#9A4E50] hover:bg-[#833F41] text-white'
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5 text-[#4B664D]" />
                          Following
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          Follow
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Public Books Showcase */}
      {publicBooks.length > 0 && (
        <section className="space-y-4">
          <h2 className="book-font-fraunces text-xl font-semibold text-[#2F2520]">
            Public Movie Books
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {publicBooks.slice(0, 8).map((book) => (
              <div key={book.id} className="space-y-1.5">
                <BookCoverCard
                  book={book}
                  onOpen={(b) => onOpenPublicBook(b, publicBooks)}
                />
                <p className="text-xs text-[#6B5B53] truncate px-0.5">
                  by {book.ownerName}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
