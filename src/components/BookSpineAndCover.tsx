import {Lock, Palette, Star} from 'lucide-react';
import {fontClassFor, type MovieBook} from '../types';

interface BookSpineProps {
  book: MovieBook;
  onOpen: (book: MovieBook) => void;
  onCustomize?: (book: MovieBook) => void;
  decorateMode?: boolean;
  heightClass?: string;
}

export function BookSpine({
  book,
  onOpen,
  onCustomize,
  decorateMode = false,
  heightClass = 'h-60 sm:h-68',
}: BookSpineProps) {
  const fontClass = fontClassFor(book.titleFont);
  const widthClass =
    book.title.length > 22
      ? 'w-14 sm:w-16'
      : book.title.length > 14
        ? 'w-12 sm:w-14'
        : 'w-11 sm:w-13';

  return (
    <div className="relative group flex flex-col items-center shrink-0">
      {onCustomize && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onCustomize(book);
          }}
          title={`Customize ${book.title}`}
          aria-label={`Customize ${book.title}`}
          className={`absolute -top-3 z-20 transition-opacity w-7 h-7 rounded-full bg-[#FFFDF9] border text-[#6B5B53] hover:text-[#9A4E50] shadow-md flex items-center justify-center cursor-pointer ${
            decorateMode
              ? 'opacity-100 border-[#9A4E50] text-[#9A4E50] scale-105'
              : 'opacity-0 group-hover:opacity-100 focus:opacity-100 border-[#E2D6C7]'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
        </button>
      )}

      <button
        type="button"
        onClick={() => onOpen(book)}
        style={{
          backgroundColor: book.spineColor,
          color: book.accentColor,
        }}
        className={`relative ${widthClass} ${heightClass} rounded-t-[4px] rounded-b-[2px] spine-lighting ${
          book.spineDesign === 'linen' ? 'spine-linen-weave' : ''
        } shadow-[3px_0_8px_-2px_rgba(47,37,32,0.34),-1px_0_3px_rgba(255,255,255,0.14)] border-r border-black/15 transition-transform duration-200 ease-out group-hover:-translate-y-3 group-hover:rotate-[-1deg] group-focus-visible:-translate-y-3 cursor-pointer overflow-hidden flex flex-col items-center justify-between py-3 px-1`}
        aria-label={`Open ${book.title} (${book.year}), rated ${book.rating} stars`}
      >
        {/* Spine Design Decorations */}
        {book.spineDesign === 'classic' && (
          <>
            <span
              className="absolute top-3.5 left-1.5 right-1.5 h-[1.5px] opacity-65"
              style={{backgroundColor: book.accentColor}}
            />
            <span
              className="absolute bottom-3.5 left-1.5 right-1.5 h-[1.5px] opacity-65"
              style={{backgroundColor: book.accentColor}}
            />
          </>
        )}

        {book.spineDesign === 'gilded' && (
          <>
            <span
              className="absolute top-2.5 left-1 right-1 h-1 border-y opacity-80"
              style={{borderColor: book.accentColor}}
            />
            <span
              className="absolute top-5 left-2 right-2 h-px opacity-50"
              style={{backgroundColor: book.accentColor}}
            />
            <span
              className="absolute bottom-5 left-2 right-2 h-px opacity-50"
              style={{backgroundColor: book.accentColor}}
            />
            <span
              className="absolute bottom-2.5 left-1 right-1 h-1 border-y opacity-80"
              style={{borderColor: book.accentColor}}
            />
          </>
        )}

        {book.spineDesign === 'banded' && (
          <>
            {[16, 26, 74, 84].map((topPct) => (
              <span
                key={topPct}
                className="absolute left-0 right-0 h-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_2px_2px_rgba(0,0,0,0.25)]"
                style={{top: `${topPct}%`, backgroundColor: 'rgba(0,0,0,0.12)'}}
              />
            ))}
          </>
        )}

        {book.spineDesign === 'botanical' && (
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 opacity-80 shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            <path d="M12 21V6" />
            <path d="M12 13C8 13 6 9 6 6c3 0 6 3 6 7Z" />
            <path d="M12 10c4 0 6-3 6-6-3 0-6 2-6 6Z" />
          </svg>
        )}

        {book.spineDesign === 'minimal' && <span className="h-1 shrink-0" />}
        {book.spineDesign !== 'botanical' && book.spineDesign !== 'minimal' && (
          <span className="text-[9px] font-medium tracking-wider opacity-75 shrink-0 mt-1 tabular-nums">
            {book.year ? book.year.slice(-2) : '•'}
          </span>
        )}

        {/* Vertical Spine Title */}
        <span
          style={{writingMode: 'vertical-rl'}}
          className={`${fontClass} rotate-180 text-sm sm:text-[15px] leading-none tracking-wide font-semibold text-center max-h-[155px] overflow-hidden text-ellipsis whitespace-nowrap my-auto px-0.5`}
        >
          {book.title}
        </span>

        {/* Bottom rating & privacy signifier */}
        <div className="flex flex-col items-center gap-0.5 shrink-0 mb-1">
          {!book.isPublic && <Lock className="w-2.5 h-2.5 opacity-80" />}
          <span className="text-[10px] opacity-85 tabular-nums font-medium">
            {book.rating.toFixed(book.rating % 1 === 0 ? 0 : 1)}★
          </span>
        </div>
      </button>
    </div>
  );
}

interface BookCoverCardProps {
  book: MovieBook;
  onOpen: (book: MovieBook) => void;
  onCustomize?: (book: MovieBook) => void;
  decorateMode?: boolean;
}

export function BookCoverCard({
  book,
  onOpen,
  onCustomize,
  decorateMode = false,
}: BookCoverCardProps) {
  const fontClass = fontClassFor(book.titleFont);

  return (
    <div className="relative group flex flex-col">
      {onCustomize && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onCustomize(book);
          }}
          title={`Customize ${book.title}`}
          aria-label={`Customize ${book.title}`}
          className={`absolute top-2.5 right-2.5 z-20 transition-opacity w-8 h-8 rounded-full bg-[#FFFDF9]/95 border text-[#6B5B53] hover:text-[#9A4E50] shadow-md flex items-center justify-center cursor-pointer ${
            decorateMode
              ? 'opacity-100 border-[#9A4E50] text-[#9A4E50]'
              : 'opacity-0 group-hover:opacity-100 focus:opacity-100 border-[#E2D6C7]'
          }`}
        >
          <Palette className="w-4 h-4" />
        </button>
      )}

      <button
        type="button"
        onClick={() => onOpen(book)}
        style={{
          backgroundColor: book.coverColor,
          color: book.accentColor,
        }}
        className={`relative w-full aspect-[3/4.2] rounded-r-lg rounded-l-[3px] overflow-hidden text-left shadow-[6px_10px_20px_-8px_rgba(47,37,32,0.38)] transition-transform duration-200 ease-out group-hover:-translate-y-2 group-hover:shadow-[10px_16px_26px_-10px_rgba(47,37,32,0.42)] cursor-pointer flex flex-col ${
          book.spineDesign === 'linen' ? 'spine-linen-weave' : ''
        }`}
      >
        {/* Left bound spine strip */}
        <span
          aria-hidden="true"
          style={{backgroundColor: book.spineColor}}
          className="absolute top-0 bottom-0 left-0 w-3.5 shadow-[inset_-2px_0_4px_rgba(0,0,0,0.2)]"
        />

        <div className="relative flex-1 flex flex-col justify-between p-4 pl-6">
          {/* Decorative border matching spine design */}
          {(book.spineDesign === 'gilded' || book.spineDesign === 'classic') && (
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-2.5 left-5 rounded-sm opacity-45 ${
                book.spineDesign === 'gilded' ? 'border-2 border-double' : 'border'
              }`}
              style={{borderColor: book.accentColor}}
            />
          )}

          {/* Top tiny meta */}
          <div className="relative flex items-center justify-between text-[11px] opacity-85">
            <span className="truncate">{book.genre}</span>
            <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
              {!book.isPublic && <Lock className="w-3 h-3" />}
              {book.year}
            </span>
          </div>

          {/* Inset Poster */}
          <div className="relative my-2.5 aspect-[3/3.3] w-full rounded-[3px] overflow-hidden bg-black/10 shadow-inner">
            {book.posterUrl ? (
              <img
                src={book.posterUrl}
                alt={book.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-2 text-center text-xs opacity-75">
                No poster yet
              </div>
            )}
          </div>

          {/* Cover Title & Rating */}
          <div className="relative">
            <h3
              className={`${fontClass} text-lg leading-tight font-semibold line-clamp-2`}
            >
              {book.title}
            </h3>
            <div className="mt-1 flex items-center gap-1 text-xs opacity-90 tabular-nums">
              <Star className="w-3 h-3 fill-current" />
              <span>{book.rating.toFixed(1)}</span>
              {book.moodTag && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{book.moodTag}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}
