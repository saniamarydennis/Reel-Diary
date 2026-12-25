import {useRef, useState} from 'react';
import {Camera, Globe, Loader2, Lock, Star} from 'lucide-react';
import {computeTasteSummary} from '../services/diaryService';
import {readImageAsDataUrl} from '../services/localDiaryStore';
import {GENRES, type MovieBook, type UserProfile} from '../types';
import {MoodDriftPanel} from './MoodDriftPanel';

interface ProfileViewProps {
  profile: UserProfile;
  books: MovieBook[];
  followingCount: number;
  onProfileUpdated: (next: UserProfile) => void;
}

export function ProfileView({
  profile,
  books,
  followingCount,
  onProfileUpdated,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [handle, setHandle] = useState(profile?.handle || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl || '');
  const [favoriteGenres, setFavoriteGenres] = useState<string[]>(
    profile?.favoriteGenres || [],
  );
  const [isPublicProfile, setIsPublicProfile] = useState(
    profile?.isPublicProfile ?? true,
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fileRef = useRef<HTMLInputElement>(null);
  const taste = computeTasteSummary(books);

  function startEdit() {
    if (!profile) return;
    setDisplayName(profile.displayName);
    setHandle(profile.handle);
    setBio(profile.bio);
    setAvatarUrl(profile.avatarUrl);
    setFavoriteGenres(profile.favoriteGenres);
    setIsPublicProfile(profile.isPublicProfile);
    setError('');
    setMessage('');
    setEditing(true);
  }

  function toggleGenre(genre: string) {
    setFavoriteGenres((prev) => {
      if (prev.includes(genre)) return prev.filter((g) => g !== genre);
      if (prev.length >= 5) return prev;
      return [...prev, genre];
    });
  }

  async function handleAvatarChange(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await readImageAsDataUrl(file, 360);
      setAvatarUrl(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Avatar upload failed.',
      );
    } finally {
      setUploading(false);
    }
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const cleaned = {
        displayName: displayName.trim() || 'Film Lover',
        handle: handle.trim().toLowerCase() || profile.handle,
        bio: bio.trim(),
        avatarUrl: avatarUrl.trim(),
        favoriteGenres,
        isPublicProfile,
      };
      onProfileUpdated({...profile, ...cleaned});
      setEditing(false);
      setMessage('Profile saved on this device.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-9 pb-24 md:pb-14 space-y-8">
      {/* Profile Card */}
      <section className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-6 sm:p-8 shadow-[0_14px_34px_-20px_rgba(47,37,32,0.22)]">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="relative shrink-0">
            <img
              src={editing ? avatarUrl || profile.avatarUrl : profile.avatarUrl}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-24 h-24 rounded-full object-cover border-2 border-[#E2D6C7] bg-[#F2EAE0]"
            />
            {editing && (
              <>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleAvatarChange(e.target.files?.[0])}
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  aria-label="Upload avatar"
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#9A4E50] text-white flex items-center justify-center shadow-md cursor-pointer"
                >
                  {uploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                </button>
              </>
            )}
          </div>

          <div className="flex-1 min-w-0 w-full">
            {!editing ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h1 className="book-font-fraunces text-3xl font-semibold text-[#2F2520]">
                      {profile.displayName}
                    </h1>
                    <p className="text-sm text-[#6B5B53] mt-0.5 flex flex-wrap items-center gap-1.5">
                      <span>@{profile.handle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        {profile.isPublicProfile ? (
                          <>
                            <Globe className="w-3.5 h-3.5 text-[#4B664D]" />
                            Public profile
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            Private profile
                          </>
                        )}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={startEdit}
                      className="px-4 py-2 min-h-[38px] rounded-xl bg-[#FAF5EC] hover:bg-[#F2EAE0] border border-[#E2D6C7] text-xs font-medium text-[#2F2520] cursor-pointer"
                    >
                      Edit Profile
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[#2F2520]/85 leading-relaxed max-w-2xl">
                  {profile.bio}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B5B53] tabular-nums pt-1">
                  <span>
                    <strong className="text-[#2F2520]">{followingCount}</strong> following
                  </span>
                  {profile.favoriteGenres.length > 0 && (
                    <span>
                      Loves {profile.favoriteGenres.join(' · ')}
                    </span>
                  )}
                </div>

                {message && (
                  <p className="text-xs text-[#4B664D] font-medium">{message}</p>
                )}
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                      Display Name
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                      Handle
                    </label>
                    <input
                      type="text"
                      maxLength={30}
                      required
                      value={handle}
                      onChange={(e) => setHandle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    maxLength={280}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6B5B53] mb-1">
                    Avatar URL (optional)
                  </label>
                  <input
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-xs"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#6B5B53] mb-2">
                    Favorite Genres (up to 5)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {GENRES.map((g) => {
                      const active = favoriteGenres.includes(g);
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => toggleGenre(g)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                            active
                              ? 'bg-[#E7EEE6] border-[#4B664D] text-[#2F2520]'
                              : 'bg-[#FAF5EC] border-[#E2D6C7] text-[#6B5B53]'
                          }`}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-[#2F2520] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublicProfile}
                    onChange={(e) => setIsPublicProfile(e.target.checked)}
                    className="accent-[#4B664D]"
                  />
                  Show my profile in Discover so friends can find my public shelf
                </label>

                {error && (
                  <p className="text-xs text-[#8A2E32] bg-[#FBEAEA] border border-[#E5B8B8] rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-xl bg-[#9A4E50] hover:bg-[#833F41] text-white text-xs font-medium cursor-pointer"
                  >
                    {saving ? 'Saving...' : 'Save Profile'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-[#6B5B53] hover:bg-[#F2EAE0] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Taste Summary */}
      <section className="space-y-4">
        <h2 className="book-font-fraunces text-2xl font-semibold text-[#2F2520]">
          Taste Summary
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-5">
            <p className="text-xs text-[#6B5B53]">Movies Logged</p>
            <p className="book-font-fraunces text-3xl font-semibold text-[#2F2520] mt-1 tabular-nums">
              {taste.totalBooks}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-5">
            <p className="text-xs text-[#6B5B53]">Average Rating</p>
            <p className="book-font-fraunces text-3xl font-semibold text-[#2F2520] mt-1 tabular-nums inline-flex items-center gap-1.5">
              {taste.averageRating.toFixed(1)}
              <Star className="w-5 h-5 fill-[#C98A3A] text-[#C98A3A]" />
            </p>
          </div>
          <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-5">
            <p className="text-xs text-[#6B5B53]">Public Books</p>
            <p className="book-font-fraunces text-3xl font-semibold text-[#2F2520] mt-1 tabular-nums">
              {taste.publicBooks}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-5">
            <p className="text-xs text-[#6B5B53]">Top Mood</p>
            <p className="book-font-caveat text-3xl font-semibold text-[#9A4E50] mt-0.5 truncate">
              {taste.topMood}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-6 space-y-4">
          <h3 className="text-sm font-semibold text-[#2F2520]">Top Genres</h3>
          {taste.topGenres.length === 0 ? (
            <p className="text-sm text-[#6B5B53]">
              Add a few movies to your bookshelf to see your genre breakdown.
            </p>
          ) : (
            <div className="space-y-3">
              {taste.topGenres.map((item, idx) => (
                <div key={item.genre} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#2F2520]">{item.genre}</span>
                    <span className="text-[#6B5B53] tabular-nums">
                      {item.count} {item.count === 1 ? 'book' : 'books'} · {item.percent}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F2EAE0] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(8, item.percent)}%`,
                        backgroundColor:
                          idx === 0
                            ? '#9A4E50'
                            : idx === 1
                              ? '#4B664D'
                              : idx === 2
                                ? '#C98A8B'
                                : '#8BA38C',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <MoodDriftPanel books={books} />
    </div>
  );
}
