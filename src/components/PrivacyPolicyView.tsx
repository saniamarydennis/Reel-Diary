import {ArrowLeft, FileText, Lock, ShieldCheck} from 'lucide-react';

export const PRIVACY_VERSION = '2026-12';

interface PrivacyPolicyViewProps {
  onBack: () => void;
  onOpenTerms?: () => void;
}

const SECTIONS = [
  {
    title: '1. Data Stored Locally on Your Device',
    body: 'Reel Diary works without requiring an account or sign-in. Your bookshelf, movie reviews, favorite quotes, custom book covers, wood styles, shelf decorations, profile bio, avatar, and uploaded photos or screenshots are saved directly in your browser’s local storage on your device.',
  },
  {
    title: '2. No Accounts, Passwords, or Ad Tracking',
    body: 'We do not require email addresses, passwords, or social logins to use Reel Diary. We do not sell your personal information, run third-party advertising trackers, or build marketing profiles from your movie diary.',
  },
  {
    title: '3. Movie Search Requests (TMDB)',
    body: 'When you search for a movie title inside the Add Movie dialog, your search query is sent to The Movie Database (TMDB) API to fetch titles, release years, genres, and posters. Manual movie entry works completely offline without sending any search queries.',
  },
  {
    title: '4. Optional Public Community Shelves',
    body: 'If you open the Discover tab, the app may request read-only public shelves and movie books hosted on Google Firebase. Your personal diary entries, uploaded photos, and profile edits stay local to your browser unless you choose to export or share them yourself.',
  },
  {
    title: '5. Uploaded Photos & Media',
    body: 'Images you add to Memories or your Profile avatar are resized inside your browser and stored locally so they remain available across reloads. Avoid uploading sensitive or private personal documents, especially on shared devices.',
  },
  {
    title: '6. Deleting Your Data & Your Choices',
    body: 'You stay in full control of your data. You can edit or delete any movie book, photo, or decoration directly inside the app at any time. To remove all saved Reel Diary data completely (including your Terms acceptance), clear this site’s storage in your browser settings.',
  },
  {
    title: '7. External Links (Buy Me a Coffee)',
    body: 'If you choose to click the optional "Buy me a coffee" button, you will leave Reel Diary and visit Buy Me a Coffee in a new tab. Any information or payment details you provide there are handled solely by Buy Me a Coffee under its own privacy policy—Reel Diary does not receive or store your card or billing information.',
  },
  {
    title: '8. Policy Updates',
    body: 'If Reel Diary’s features or hosting change in the future, this Privacy Policy will be updated with a revised date at the top of the page. If you deploy your own copy of this project publicly, customize this page with your own contact email and local privacy requirements.',
  },
] as const;

export function PrivacyPolicyView({
  onBack,
  onOpenTerms,
}: PrivacyPolicyViewProps) {
  return (
    <div className="min-h-screen flex flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="w-full max-w-3xl mx-auto">
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5B53] hover:text-[#2F2520] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <article className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] shadow-[0_18px_50px_-24px_rgba(47,37,32,0.28)] overflow-hidden">
          <header className="px-6 pt-7 pb-5 sm:px-9 sm:pt-9 border-b border-[#E2D6C7] bg-[#FAF5EC]/65">
            <div className="flex items-center gap-2 text-xs font-medium text-[#4B664D] mb-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>Reel Diary</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#6B5B53]">Updated December 2026</span>
            </div>
            <h1 className="book-font-fraunces text-3xl sm:text-4xl font-semibold tracking-tight text-[#2F2520]">
              Privacy Policy
            </h1>
            <p className="mt-2 text-sm text-[#6B5B53] leading-relaxed max-w-2xl">
              A clear, plain-language explanation of what information Reel Diary saves, how movie search works, and how you can delete your data anytime.
            </p>
          </header>

          <div className="px-6 py-6 sm:px-9 sm:py-7 space-y-5">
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
                Your movie diary is stored on your own device by default—no cloud login required.
              </p>
            </div>
          </div>

          <footer className="px-6 py-4 sm:px-9 border-t border-[#E2D6C7] bg-[#FAF5EC]/60 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B5B53]">
            <div className="flex items-center gap-3">
              <span>Version {PRIVACY_VERSION}</span>
              {onOpenTerms && (
                <button
                  type="button"
                  onClick={onOpenTerms}
                  className="inline-flex items-center gap-1 underline decoration-[#D6C7B5] underline-offset-4 hover:text-[#2F2520] hover:decoration-[#9A4E50] cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Terms &amp; Conditions
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 rounded-xl bg-[#9A4E50] hover:bg-[#833F41] text-white text-xs font-medium cursor-pointer"
            >
              Done
            </button>
          </footer>
        </article>
      </div>
    </div>
  );
}
