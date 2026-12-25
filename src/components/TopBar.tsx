import {BookOpen, BookPlus, Compass, HelpCircle, UserRound} from 'lucide-react';
import type {AppTab, UserProfile} from '../types';

interface TopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  user: UserProfile | null;
  onAddMovie: () => void;
}

const NAV_ITEMS: {id: AppTab; label: string}[] = [
  {id: 'shelf', label: 'Shelf'},
  {id: 'discover', label: 'Discover'},
  {id: 'profile', label: 'Profile'},
  {id: 'guide', label: 'Guide'},
];

export function TopBar({
  activeTab,
  onSelectTab,
  user,
  onAddMovie,
}: TopBarProps) {
  return (
    <>
      {/* Desktop & Mobile Top Navigation — Strict 3-zone contract */}
      <header className="sticky top-0 z-30 h-14 sm:h-16 bg-[#FAF5EC]/92 backdrop-blur-md border-b border-[#E2D6C7]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('shelf')}
            className="book-font-fraunces text-xl sm:text-2xl font-semibold tracking-tight text-[#2F2520] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A4E50]"
          >
            Reel Diary
          </button>

          {/* Zone 2: Clean single-line text nav links (hidden on narrow mobile in favor of bottom tabs) */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6B5B53]"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#2F2520] border-[#9A4E50]'
                      : 'border-transparent hover:text-[#2F2520] hover:border-[#C98A8B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onAddMovie}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#9A4E50] hover:bg-[#833F41] text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A4E50]"
            >
              <BookPlus className="w-4 h-4 shrink-0" />
              <span>Add Movie</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Thumb-zone navigation, compact 64px height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FAF5EC]/95 backdrop-blur-md border-t border-[#E2D6C7] pb-safe"
      >
        <div className="grid grid-cols-5 h-15 items-center">
          <button
            type="button"
            onClick={() => onSelectTab('shelf')}
            className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 text-[11px] font-medium cursor-pointer ${
              activeTab === 'shelf' ? 'text-[#9A4E50]' : 'text-[#6B5B53]'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span>Shelf</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('discover')}
            className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 text-[11px] font-medium cursor-pointer ${
              activeTab === 'discover' ? 'text-[#9A4E50]' : 'text-[#6B5B53]'
            }`}
          >
            <Compass className="w-5 h-5" />
            <span>Discover</span>
          </button>
          <button
            type="button"
            onClick={onAddMovie}
            className="flex flex-col items-center justify-center min-h-[44px] gap-0.5 text-[11px] font-medium text-[#9A4E50] cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full bg-[#9A4E50] text-white flex items-center justify-center shadow-sm -mt-2">
              <BookPlus className="w-4 h-4" />
            </span>
            <span className="sr-only">Add Movie</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('profile')}
            className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 text-[11px] font-medium cursor-pointer ${
              activeTab === 'profile' ? 'text-[#9A4E50]' : 'text-[#6B5B53]'
            }`}
          >
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className={`w-5 h-5 rounded-full object-cover ${
                  activeTab === 'profile' ? 'ring-2 ring-[#9A4E50]' : ''
                }`}
              />
            ) : (
              <UserRound className="w-5 h-5" />
            )}
            <span>Profile</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('guide')}
            className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 text-[11px] font-medium cursor-pointer ${
              activeTab === 'guide' ? 'text-[#9A4E50]' : 'text-[#6B5B53]'
            }`}
          >
            <HelpCircle className="w-5 h-5" />
            <span>Guide</span>
          </button>
        </div>
      </nav>
    </>
  );
}
