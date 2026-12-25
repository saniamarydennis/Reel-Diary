import {useState} from 'react';
import {ArrowLeft, CheckSquare, FileText, ShieldCheck, Square} from 'lucide-react';

export const TERMS_VERSION = '2026-12';
export const TERMS_STORAGE_KEY = 'reel_diary_terms_accepted_v1';

interface TermsViewProps {
  mode: 'gate' | 'view';
  onAccept?: () => void;
  onBack?: () => void;
  onOpenPrivacy?: () => void;
}

const SECTIONS = [
  {
    title: '1. Using Reel Diary',
    body: 'Reel Diary lets you log films, customize book spines, upload memory photos, decorate pages, and explore community shelves. No account or sign-in is required—your bookshelf, entries, profile, and decorations are saved directly in your browser on this device.',
  },
  {
    title: '2. Privacy & Your Entries',
    body: 'Your movie diary stays in your browser’s local storage unless you choose to share screenshots or export them yourself. Avoid adding sensitive personal details that you do not want stored on a shared device.',
  },
  {
    title: '3. Your Reviews, Photos & Uploaded Content',
    body: 'You keep full ownership of the reviews, quotes, captions, scrapbook layouts, and images you add to Reel Diary. Uploaded photos and screenshots are resized and stored locally in your browser. Only upload media you have the right to save or share.',
  },
  {
    title: '4. Third-Party Services & TMDB Notice',
    body: 'Movie search results (titles, release years, genres, and posters) are supplied by The Movie Database (TMDB) API. This app uses the TMDB API but is not endorsed or certified by TMDB. Any optional public shelves shown in Discover are hosted via Google Firebase.',
  },
  {
    title: '5. Respectful Community',
    body: 'When browsing public shelves, please be respectful and spoiler-considerate.',
  },
  {
    title: '6. Optional Support (Buy Me a Coffee)',
    body: 'Reel Diary includes an optional external link to Buy Me a Coffee for voluntary support. Any payments or tips are processed entirely on Buy Me a Coffee and are governed by Buy Me a Coffee’s own terms, refund policies, and privacy policy. Reel Diary does not collect, process, or store your payment details, and core features remain free regardless of support.',
  },
  {
    title: '7. Local Storage, Availability & Updates',
    body: 'Reel Diary is provided on an "as is" and "as available" basis without warranties of any kind. Because entries are stored locally in your browser, clearing your browser data or switching devices will reset your shelf. We may update features or these Terms & Conditions from time to time; continuing to use Reel Diary after an update means you accept the revised terms.',
  },
] as const;

export function TermsView({
  mode,
  onAccept,
  onBack,
  onOpenPrivacy,
}: TermsViewProps) {
  const [checked, setChecked] = useState(false);

  return (
    <div className="min-h-screen flex flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="w-full max-w-3xl mx-auto">
        {mode === 'view' && onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5B53] hover:text-[#2F2520] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Reel Diary
          </button>
        )}

        <article className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] shadow-[0_18px_50px_-24px_rgba(47,37,32,0.28)] overflow-hidden">
          {/* Warm Editorial Header */}
          <header className="px-6 pt-7 pb-5 sm:px-9 sm:pt-9 border-b border-[#E2D6C7] bg-[#FAF5EC]/65">
            <div className="flex items-center gap-2 text-xs font-medium text-[#9A4E50] mb-2">
              <FileText className="w-4 h-4 shrink-0" />
              <span>Reel Diary</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#6B5B53]">Updated December 2026</span>
            </div>
            <h1 className="book-font-fraunces text-3xl sm:text-4xl font-semibold tracking-tight text-[#2F2520]">
              Terms &amp; Conditions
            </h1>
            <p className="mt-2 text-sm text-[#6B5B53] leading-relaxed max-w-2xl">
              {mode === 'gate'
                ? 'Before opening your bookshelf, please take a quick moment to review and accept how Reel Diary handles your account, movie entries, and privacy.'
                : 'A plain-language summary of the terms for using Reel Diary, your diary entries, and third-party services.'}
            </p>
          </header>

          {/* Scrollable Terms Paper Body */}
          <div
            className={`px-6 py-6 sm:px-9 sm:py-7 space-y-5 ${
              mode === 'gate' ? 'max-h-[48vh] sm:max-h-[52vh] overflow-y-auto' : ''
            }`}
          >
            {SECTIONS.map((section) => (
              <section key={section.title} className="space-y-1.5">
                <h2 className="book-font-fraunces text-base sm:text-lg font-semibold text-[#2F2520]">
                  {section.title}
                </h2>
                <p className="text-sm text-[#6B5B53] leading-relaxed">
                  {section.body}
                </p>
              </section>
            ))}

            <div className="pt-3 border-t border-[#E2D6C7]/80 flex items-start gap-2.5 text-xs text-[#6B5B53]">
              <ShieldCheck className="w-4 h-4 text-[#4B664D] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                This page covers basic app usage for your personal movie diary. If you deploy your own copy of Reel Diary publicly, review and tailor these terms for your own jurisdiction and contact email.
              </p>
            </div>
          </div>

          {/* Footer Action */}
          {mode === 'gate' && onAccept ? (
            <footer className="px-6 py-5 sm:px-9 border-t border-[#E2D6C7] bg-[#FAF5EC]/75 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => setChecked((prev) => !prev)}
                  className="flex items-center gap-2.5 text-left text-xs sm:text-sm font-medium text-[#2F2520] cursor-pointer select-none"
                >
                  {checked ? (
                    <CheckSquare className="w-5 h-5 text-[#4B664D] shrink-0" />
                  ) : (
                    <Square className="w-5 h-5 text-[#9A4E50] shrink-0" />
                  )}
                  <span>
                    I have read and agree to the Terms &amp; Conditions and Privacy Policy.
                  </span>
                </button>
                {onOpenPrivacy && (
                  <button
                    type="button"
                    onClick={onOpenPrivacy}
                    className="ml-7.5 text-xs text-[#9A4E50] underline decoration-[#D6C7B5] underline-offset-4 hover:text-[#2F2520] cursor-pointer"
                  >
                    Read Privacy Policy
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={!checked}
                onClick={onAccept}
                className="w-full sm:w-auto px-6 py-2.5 min-h-[42px] rounded-xl bg-[#9A4E50] hover:bg-[#833F41] disabled:bg-[#C9B9AF] disabled:cursor-not-allowed text-white text-sm font-medium whitespace-nowrap transition-colors cursor-pointer shadow-xs"
              >
                Accept &amp; Enter Reel Diary
              </button>
            </footer>
          ) : (
            <footer className="px-6 py-4 sm:px-9 border-t border-[#E2D6C7] bg-[#FAF5EC]/60 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B5B53]">
              <div className="flex items-center gap-3">
                <span>Version {TERMS_VERSION}</span>
                {onOpenPrivacy && (
                  <button
                    type="button"
                    onClick={onOpenPrivacy}
                    className="underline decoration-[#D6C7B5] underline-offset-4 hover:text-[#2F2520] hover:decoration-[#9A4E50] cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                )}
              </div>
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="px-4 py-2 rounded-xl bg-[#9A4E50] hover:bg-[#833F41] text-white text-xs font-medium cursor-pointer"
                >
                  Done
                </button>
              )}
            </footer>
          )}
        </article>
      </div>
    </div>
  );
}
