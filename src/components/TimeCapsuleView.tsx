import {useState} from 'react';
import {ArrowLeft, BookPlus, Eye, EyeOff, Lock} from 'lucide-react';
import {
  MOOD_AXES,
  MOOD_AXIS_META,
  type TimeCapsulePayload,
} from '../services/diaryAnalytics';
import {StarRating} from './StarRating';

interface TimeCapsuleViewProps {
  capsule: TimeCapsulePayload;
  alreadyLogged: boolean;
  onLogMyWatch: (rating: number, note: string) => void;
  onExit: () => void;
}

export function TimeCapsuleView({
  capsule,
  alreadyLogged,
  onLogMyWatch,
  onExit,
}: TimeCapsuleViewProps) {
  const [unlocked, setUnlocked] = useState(alreadyLogged);
  const [showLogForm, setShowLogForm] = useState(false);
  const [myRating, setMyRating] = useState(4);
  const [myNote, setMyNote] = useState('');

  const spoilerCount = capsule.segments.filter((s) => s.isSpoiler).length;

  function handleConfirmLog(e: React.FormEvent) {
    e.preventDefault();
    onLogMyWatch(myRating, myNote.trim());
    setUnlocked(true);
    setShowLogForm(false);
  }

  return (
    <div className="min-h-screen bg-[#FAF5EC] text-[#2F2520] px-4 sm:px-6 py-8 sm:py-12">
      <div className="max-w-3xl mx-auto space-y-6">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B5B53] hover:text-[#2F2520] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Open Reel Diary
        </button>

        <article
          className="rounded-2xl p-2 sm:p-3 shadow-[0_24px_60px_-20px_rgba(47,37,32,0.34)]"
          style={{backgroundColor: capsule.coverColor}}
        >
          <div className="rounded-xl bg-[#FFFDF9] border border-[#D8C9B7] p-6 sm:p-9 space-y-6">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              {capsule.posterUrl ? (
                <div className="w-28 sm:w-32 shrink-0 polaroid-frame -rotate-1">
                  <img
                    src={capsule.posterUrl}
                    alt={capsule.title}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[3/4] object-cover"
                  />
                </div>
              ) : (
                <div
                  className="w-28 h-36 rounded-lg shrink-0 flex items-center justify-center p-3 text-center text-xs font-medium"
                  style={{
                    backgroundColor: capsule.spineColor,
                    color: capsule.accentColor,
                  }}
                >
                  {capsule.title}
                </div>
              )}

              <div className="space-y-2 flex-1 min-w-0">
                <p className="text-xs text-[#6B5B53]">
                  Time capsule by {capsule.ownerName}
                </p>
                <h1 className="book-font-fraunces text-3xl sm:text-4xl font-semibold text-[#2F2520]">
                  {capsule.title}
                </h1>
                <p className="text-xs text-[#6B5B53]">
                  {capsule.genre}
                  {capsule.year ? ` · ${capsule.year}` : ''}
                  {capsule.director ? ` · Dir. ${capsule.director}` : ''}
                  {capsule.watchedDate ? ` · Watched ${capsule.watchedDate}` : ''}
                  {capsule.weatherNote ? ` · ${capsule.weatherNote}` : ''}
                </p>
                <div className="pt-1">
                  <StarRating value={capsule.rating} size="md" />
                </div>
              </div>
            </div>

            {capsule.palette.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 py-3 border-y border-[#E2D6C7]/80">
                <span className="text-xs text-[#6B5B53]">Scene palette</span>
                {capsule.palette.map((sw) => (
                  <span key={`${sw.hex}-${sw.family}`} className="inline-flex items-center gap-1.5 text-xs tabular-nums">
                    <span
                      className="w-3.5 h-3.5 rounded-sm border border-[#2F2520]/15"
                      style={{backgroundColor: sw.hex}}
                    />
                    <span className="font-mono text-[11px]">{sw.hex}</span>
                  </span>
                ))}
              </div>
            )}

            <div className="space-y-4">
              {capsule.segments.map((seg, idx) => {
                if (!seg.isSpoiler || unlocked) {
                  return (
                    <div key={idx} className="space-y-1">
                      {seg.isSpoiler && (
                        <p className="text-[11px] font-medium text-[#9A4E50]">
                          Spoiler revealed
                        </p>
                      )}
                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#2F2520] whitespace-pre-line">
                        {seg.text}
                      </p>
                    </div>
                  );
                }

                return (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#FAF5EC] border border-dashed border-[#C98A8B] p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <Lock className="w-4 h-4 text-[#9A4E50] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[#2F2520]">
                          Spoiler-sealed paragraph
                        </p>
                        <p className="text-xs text-[#6B5B53]">
                          Log your own watch to save this film on your shelf and unlock {spoilerCount === 1 ? 'this spoiler' : `all ${spoilerCount} spoilers`}, or reveal anyway.
                        </p>
                      </div>
                    </div>

                    {!showLogForm ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowLogForm(true)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-[#9A4E50] hover:bg-[#833F41] text-white text-xs font-medium cursor-pointer"
                        >
                          <BookPlus className="w-3.5 h-3.5" />
                          Log my watch to unlock
                        </button>
                        <button
                          type="button"
                          onClick={() => setUnlocked(true)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-[#FFFDF9] border border-[#E2D6C7] text-[#6B5B53] hover:text-[#2F2520] text-xs font-medium cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Reveal anyway
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleConfirmLog} className="space-y-3 pt-1">
                        <div>
                          <label className="block text-[11px] font-medium text-[#6B5B53] mb-1">
                            Your rating
                          </label>
                          <StarRating value={myRating} onChange={setMyRating} size="md" />
                        </div>
                        <textarea
                          rows={2}
                          maxLength={1000}
                          value={myNote}
                          onChange={(e) => setMyNote(e.target.value)}
                          placeholder="Quick thought after watching..."
                          className="w-full px-3 py-2 rounded-lg bg-[#FFFDF9] border border-[#E2D6C7] text-xs text-[#2F2520]"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-lg bg-[#4B664D] hover:bg-[#3C533E] text-white text-xs font-medium cursor-pointer"
                          >
                            Save to my shelf &amp; unlock
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowLogForm(false)}
                            className="px-3 py-2 rounded-lg text-xs text-[#6B5B53] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })}

              {unlocked && spoilerCount > 0 && (
                <button
                  type="button"
                  onClick={() => setUnlocked(false)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#6B5B53] hover:text-[#2F2520] cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  Hide spoilers again
                </button>
              )}
            </div>

            {capsule.favoriteQuote && (
              <blockquote className="book-font-caveat text-2xl sm:text-3xl text-[#6B5B53] leading-snug pt-4 border-t border-[#E2D6C7]/80">
                “{capsule.favoriteQuote}”
              </blockquote>
            )}

            <div className="pt-3 border-t border-[#E2D6C7]/80 grid grid-cols-4 gap-3">
              {MOOD_AXES.map((axis) => (
                <div key={axis} className="space-y-1">
                  <span className="block text-[11px] text-[#6B5B53]">
                    {MOOD_AXIS_META[axis].label}
                  </span>
                  <div className="h-1.5 rounded-full bg-[#F2EAE0] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.round((capsule.moodWeights[axis] || 0) * 100)}%`,
                        backgroundColor: MOOD_AXIS_META[axis].color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
