import type {RefObject} from 'react';
import type {DecorationItem, MovieBook} from '../types';
import {DecorationOverlay} from './DecorationOverlay';

interface ScrapbookCanvasProps {
  book: MovieBook;
  items: DecorationItem[];
  canEdit: boolean;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChangeItems: (next: DecorationItem[]) => void;
  canvasRef?: RefObject<HTMLDivElement | null>;
}

export function ScrapbookCanvas({
  book,
  items,
  canEdit,
  selectedId,
  onSelect,
  onChangeItems,
  canvasRef,
}: ScrapbookCanvasProps) {
  return (
    <div
      ref={canvasRef}
      className="relative min-h-[380px] sm:min-h-[440px] rounded-xl border border-[#E2D6C7] p-3 sm:p-8 flex flex-col items-center justify-center text-center overflow-hidden"
    >
      {/* Background Keepsake Card */}
      <div className="max-w-sm w-full pointer-events-none opacity-95 space-y-3">
        {book.posterUrl && (
          <div className="w-28 sm:w-36 mx-auto polaroid-frame -rotate-2">
            <img
              src={book.posterUrl}
              alt={book.title}
              referrerPolicy="no-referrer"
              className="w-full aspect-[3/4] object-cover"
            />
          </div>
        )}
        <h4 className="book-font-fraunces text-2xl font-semibold text-[#2F2520]">
          {book.title}
        </h4>
        {book.favoriteQuote && (
          <p className="book-font-caveat text-2xl text-[#6B5B53] leading-snug">
            “{book.favoriteQuote}”
          </p>
        )}
        <p className="text-xs text-[#6B5B53]">
          {book.moodTag} · {book.watchedDate || 'Undated'}
        </p>
      </div>

      <DecorationOverlay
        items={items}
        interactive={canEdit}
        selectedId={selectedId}
        onSelect={onSelect}
        onChange={onChangeItems}
      />
    </div>
  );
}
