import {useMemo, useState} from 'react';
import {Check, Copy, EyeOff, Share2, X} from 'lucide-react';
import {
  encodeTimeCapsuleUrl,
  hasSpoilers,
  parseSpoilerSegments,
} from '../services/diaryAnalytics';
import type {MovieBook} from '../types';

interface TimeCapsuleModalProps {
  book: MovieBook;
  onClose: () => void;
}

export function TimeCapsuleModal({book, onClose}: TimeCapsuleModalProps) {
  const [copied, setCopied] = useState(false);

  const capsuleUrl = useMemo(() => encodeTimeCapsuleUrl(book), [book]);
  const segments = useMemo(() => parseSpoilerSegments(book.opinion), [book.opinion]);
  const spoilerCount = useMemo(
    () => segments.filter((s) => s.isSpoiler).length,
    [segments],
  );
  const containsSpoilers = hasSpoilers(book.opinion);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(capsuleUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#2F2520]/58 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Share spoiler-safe time capsule"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E2D6C7] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[#9A4E50]" />
            <h2 className="book-font-fraunces text-xl font-semibold text-[#2F2520]">
              Spoiler-Safe Time Capsule
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="w-8 h-8 rounded-full hover:bg-[#F2EAE0] text-[#6B5B53] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-[#6B5B53] leading-relaxed">
            Share a read-only link to your entry for <strong className="text-[#2F2520]">{book.title}</strong>.
            {containsSpoilers
              ? ` ${spoilerCount} spoiler-tagged ${spoilerCount === 1 ? 'paragraph stays' : 'paragraphs stay'} sealed until your friend unlocks them or logs their own watch.`
              : ' Wrap any plot twists in [spoiler]...[/spoiler] inside your review to seal them for friends.'}
          </p>

          <div className="rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] p-3.5 space-y-2 max-h-44 overflow-y-auto">
            <p className="text-[11px] font-medium text-[#6B5B53]">Friend preview</p>
            {segments.map((seg, i) =>
              seg.isSpoiler ? (
                <div
                  key={i}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F2EAE0] border border-dashed border-[#C98A8B] text-xs text-[#6B5B53]"
                >
                  <EyeOff className="w-3.5 h-3.5 text-[#9A4E50] shrink-0" />
                  <span>Sealed spoiler paragraph — unlocked after watching</span>
                </div>
              ) : (
                <p key={i} className="text-xs text-[#2F2520] leading-relaxed">
                  {seg.text}
                </p>
              ),
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="capsule-share-url" className="block text-xs font-medium text-[#6B5B53]">
              Read-only share link
            </label>
            <div className="flex items-center gap-2">
              <input
                id="capsule-share-url"
                type="text"
                readOnly
                value={capsuleUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E2D6C7] text-xs text-[#2F2520] font-mono truncate"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#9A4E50] hover:bg-[#833F41] text-white text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy link
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="text-[11px] text-[#6B5B53]">
            This link encodes only the public review fields shown above and requires no account to open.
          </p>
        </div>
      </div>
    </div>
  );
}
