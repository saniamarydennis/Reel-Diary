import {useState} from 'react';
import {RotateCcw, Sparkles, Star, Trash2, Type} from 'lucide-react';
import {
  DOODLE_OPTIONS,
  STICKER_OPTIONS,
  WASHI_PATTERNS,
  type DecorationItem,
} from '../types';
import {DoodleArt, StickerArt} from './ScrapbookArt';

export const DECOR_COLORS = [
  '#9A4E50',
  '#4B664D',
  '#B97862',
  '#526576',
  '#C98A3A',
  '#4A3931',
];

export type QuickKitId = 'taped-corners' | 'cinema-night' | 'botanical' | 'love-note';

export const QUICK_DECOR_KITS: {
  id: QuickKitId;
  label: string;
  description: string;
}[] = [
  {id: 'taped-corners', label: 'Taped Corners', description: 'Pastel washi & stars'},
  {id: 'cinema-night', label: 'Cinema Night', description: 'Ticket, popcorn & clapper'},
  {id: 'botanical', label: 'Botanical', description: 'Daisies, sage tape & swirl'},
  {id: 'love-note', label: 'Cozy Hearts', description: 'Ribbon, hearts & note'},
];

export function buildKitItems(kitId: QuickKitId): DecorationItem[] {
  const stamp = Date.now();
  switch (kitId) {
    case 'taped-corners':
      return [
        {id: `k-${stamp}-1`, type: 'washi', kind: 'rose-stripe', x: 14, y: 10, rotation: -14, scale: 0.95, color: '#9A4E50'},
        {id: `k-${stamp}-2`, type: 'washi', kind: 'butter-dots', x: 86, y: 10, rotation: 14, scale: 0.95, color: '#C98A3A'},
        {id: `k-${stamp}-3`, type: 'star', kind: 'star', x: 88, y: 84, rotation: 12, scale: 0.85, color: '#C98A3A'},
        {id: `k-${stamp}-4`, type: 'doodle', kind: 'underline', x: 18, y: 88, rotation: -2, scale: 0.95, color: '#9A4E50'},
      ];
    case 'cinema-night':
      return [
        {id: `k-${stamp}-1`, type: 'washi', kind: 'kraft-solid', x: 14, y: 10, rotation: -6, scale: 0.9, color: '#B97862'},
        {id: `k-${stamp}-2`, type: 'sticker', kind: 'ticket', x: 84, y: 12, rotation: 10, scale: 0.95, color: '#9A4E50'},
        {id: `k-${stamp}-3`, type: 'sticker', kind: 'popcorn', x: 86, y: 80, rotation: -8, scale: 0.9, color: '#9A4E50'},
        {id: `k-${stamp}-4`, type: 'sticker', kind: 'clapper', x: 14, y: 80, rotation: -10, scale: 0.85, color: '#4A3931'},
      ];
    case 'botanical':
      return [
        {id: `k-${stamp}-1`, type: 'washi', kind: 'sage-grid', x: 82, y: 10, rotation: 9, scale: 1, color: '#4B664D'},
        {id: `k-${stamp}-2`, type: 'sticker', kind: 'daisy', x: 12, y: 12, rotation: -10, scale: 0.95, color: '#4B664D'},
        {id: `k-${stamp}-3`, type: 'doodle', kind: 'swirl', x: 16, y: 86, rotation: 0, scale: 0.95, color: '#4B664D'},
        {id: `k-${stamp}-4`, type: 'sticker', kind: 'teacup', x: 84, y: 82, rotation: 6, scale: 0.9, color: '#4B664D'},
      ];
    case 'love-note':
      return [
        {id: `k-${stamp}-1`, type: 'washi', kind: 'rose-stripe', x: 82, y: 10, rotation: 10, scale: 0.95, color: '#9A4E50'},
        {id: `k-${stamp}-2`, type: 'sticker', kind: 'ribbon', x: 14, y: 12, rotation: -12, scale: 0.95, color: '#9A4E50'},
        {id: `k-${stamp}-3`, type: 'doodle', kind: 'hearts', x: 82, y: 80, rotation: -6, scale: 0.95, color: '#9A4E50'},
        {id: `k-${stamp}-4`, type: 'note', kind: 'handwritten', x: 20, y: 86, rotation: -3, scale: 0.95, color: '#9A4E50', text: 'Rewatch soon!', font: 'caveat'},
      ];
  }
}

interface DecorationTrayProps {
  itemCount: number;
  maxItems?: number;
  inkColor: string;
  canUndo: boolean;
  dirty: boolean;
  saving?: boolean;
  onChangeInkColor: (color: string) => void;
  onAddItem: (
    item: Omit<DecorationItem, 'id' | 'x' | 'y' | 'rotation' | 'scale'>,
  ) => void;
  onApplyKit: (kitId: QuickKitId) => void;
  onUndo: () => void;
  onClearAll: () => void;
  onSave?: () => void;
}

const TABS = [
  {id: 'stickers', label: 'Stickers'},
  {id: 'washi', label: 'Washi'},
  {id: 'doodles', label: 'Doodles'},
  {id: 'note', label: 'Note'},
  {id: 'kits', label: 'Sets'},
] as const;

export function DecorationTray({
  itemCount,
  maxItems = 30,
  inkColor,
  canUndo,
  dirty,
  saving,
  onChangeInkColor,
  onAddItem,
  onApplyKit,
  onUndo,
  onClearAll,
  onSave,
}: DecorationTrayProps) {
  const [activeTab, setActiveTab] = useState<
    'stickers' | 'kits' | 'washi' | 'doodles' | 'note'
  >('stickers');
  const [noteText, setNoteText] = useState('');
  const [noteFont, setNoteFont] = useState<'caveat' | 'patrick'>('caveat');

  const isFull = itemCount >= maxItems;

  return (
    <aside
      aria-label="Stickers and decorations"
      className="h-full flex flex-col bg-[#FFFDF9] border-r border-[#E2D6C7] select-none"
    >
      {/* Top Pinned Category Switcher & Color Controls */}
      <div className="p-2 sm:p-3 border-b border-[#E2D6C7]/90 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-1">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#6B5B53] truncate">
            Decorate
          </h3>
          <span className="text-[10px] text-[#6B5B53] tabular-nums shrink-0">
            {itemCount}/{maxItems}
          </span>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-1 p-1 rounded-lg bg-[#F2EAE0]">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`w-full sm:w-auto px-2 py-1 min-h-[28px] rounded-md text-[11px] font-medium cursor-pointer transition-colors text-left sm:text-center whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#FFFDF9] text-[#2F2520] shadow-xs'
                  : 'text-[#6B5B53] hover:text-[#2F2520]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Ink Color Swatches */}
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Color picker">
          {DECOR_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onChangeInkColor(c)}
              className={`w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full cursor-pointer border-2 transition-transform hover:scale-110 ${
                inkColor === c ? 'border-[#2F2520] scale-110' : 'border-white'
              }`}
              style={{backgroundColor: c}}
              aria-label={`Color ${c}`}
            />
          ))}
        </div>

        {/* Undo / Clear / Save Actions */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="Undo last decoration"
            aria-label="Undo last decoration"
            className="flex-1 inline-flex items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg bg-[#FAF5EC] border border-[#E2D6C7] text-[11px] text-[#6B5B53] hover:text-[#2F2520] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Undo</span>
          </button>

          {itemCount > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              title="Clear all decorations"
              aria-label="Clear all decorations"
              className="flex-1 inline-flex items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg bg-[#FAF5EC] border border-[#E2D6C7] text-[11px] text-[#6B5B53] hover:text-[#8A2E32] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
        </div>

        {onSave && dirty && (
          <button
            type="button"
            disabled={saving}
            onClick={onSave}
            className="w-full py-1.5 min-h-[32px] rounded-lg bg-[#4B664D] hover:bg-[#3C533E] text-white text-xs font-medium cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        )}
      </div>

      {/* Scrollable Vertical Picker Area */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2 sm:p-2.5 space-y-2">
        {activeTab === 'stickers' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={isFull}
              onClick={() => onAddItem({type: 'star', kind: 'star', color: '#C98A3A'})}
              className="flex flex-col items-center justify-center gap-0.5 p-2 rounded-xl border border-[#E2D6C7] bg-[#FAF5EC] hover:border-[#9A4E50] hover:bg-[#F5E6E4]/35 disabled:opacity-40 cursor-pointer transition-colors"
              title="Gold Star"
            >
              <Star className="w-7 h-7 fill-[#C98A3A] text-[#C98A3A]" />
              <span className="text-[10px] text-[#6B5B53] truncate max-w-full">
                Gold Star
              </span>
            </button>

            {STICKER_OPTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={isFull}
                onClick={() =>
                  onAddItem({type: 'sticker', kind: s.id, color: inkColor})
                }
                className="flex flex-col items-center justify-center gap-0.5 p-1.5 sm:p-2 rounded-xl border border-[#E2D6C7] bg-[#FAF5EC] hover:border-[#9A4E50] hover:bg-[#F5E6E4]/35 disabled:opacity-40 cursor-pointer transition-colors overflow-hidden"
                title={`Add ${s.label}`}
              >
                <div className="h-8 flex items-center justify-center scale-75">
                  <StickerArt kind={s.id} color={inkColor} />
                </div>
                <span className="text-[10px] text-[#6B5B53] truncate max-w-full">
                  {s.label}
                </span>
              </button>
            ))}
          </div>
        )}

        {activeTab === 'washi' && (
          <div className="grid grid-cols-1 gap-1.5 sm:gap-2">
            {WASHI_PATTERNS.map((w) => (
              <button
                key={w.id}
                type="button"
                disabled={isFull}
                onClick={() =>
                  onAddItem({type: 'washi', kind: w.id, color: inkColor})
                }
                className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl border border-[#E2D6C7] bg-[#FAF5EC] hover:border-[#9A4E50] disabled:opacity-40 cursor-pointer transition-colors"
              >
                <span
                  className="w-full max-w-[130px] h-5 washi-tape-edge inline-block"
                  style={{background: w.background}}
                />
                <span className="text-[10px] font-medium text-[#6B5B53] text-center leading-tight">
                  {w.label}
                </span>
              </button>
            ))}
          </div>
        )}

        {activeTab === 'doodles' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
            {DOODLE_OPTIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                disabled={isFull}
                onClick={() =>
                  onAddItem({type: 'doodle', kind: d.id, color: inkColor})
                }
                className="flex flex-col items-center justify-center gap-0.5 p-1.5 sm:p-2 rounded-xl border border-[#E2D6C7] bg-[#FAF5EC] hover:border-[#9A4E50] disabled:opacity-40 cursor-pointer transition-colors overflow-hidden"
              >
                <div className="h-8 flex items-center justify-center scale-[0.65]">
                  <DoodleArt kind={d.id} color={inkColor} />
                </div>
                <span className="text-[10px] text-[#6B5B53] truncate max-w-full">
                  {d.label}
                </span>
              </button>
            ))}
          </div>
        )}

        {activeTab === 'note' && (
          <div className="space-y-2">
            <textarea
              rows={3}
              maxLength={120}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write a note..."
              className={`w-full px-2.5 py-2 rounded-lg bg-[#FAF5EC] border border-[#E2D6C7] text-xs sm:text-sm text-[#2F2520] focus:outline-none focus:border-[#9A4E50] ${
                noteFont === 'caveat' ? 'book-font-caveat text-lg sm:text-xl' : 'book-font-patrick'
              }`}
            />
            <select
              aria-label="Note font"
              value={noteFont}
              onChange={(e) => setNoteFont(e.target.value as 'caveat' | 'patrick')}
              className="w-full px-2 py-1.5 rounded-lg bg-[#FAF5EC] border border-[#E2D6C7] text-[11px] text-[#2F2520]"
            >
              <option value="caveat">Caveat</option>
              <option value="patrick">Patrick Hand</option>
            </select>
            <button
              type="button"
              disabled={isFull || !noteText.trim()}
              onClick={() => {
                if (!noteText.trim()) return;
                onAddItem({
                  type: 'note',
                  kind: 'handwritten',
                  color: inkColor,
                  text: noteText.trim(),
                  font: noteFont,
                });
                setNoteText('');
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#9A4E50] hover:bg-[#833F41] disabled:opacity-45 text-white text-[11px] font-medium cursor-pointer"
            >
              <Type className="w-3.5 h-3.5 shrink-0" />
              <span>Add</span>
            </button>
          </div>
        )}

        {activeTab === 'kits' && (
          <div className="grid grid-cols-1 gap-1.5 sm:gap-2">
            {QUICK_DECOR_KITS.map((kit) => (
              <button
                key={kit.id}
                type="button"
                onClick={() => onApplyKit(kit.id)}
                className="text-left p-2 rounded-xl border border-[#E2D6C7] bg-[#FAF5EC] hover:border-[#9A4E50] hover:bg-[#F5E6E4]/45 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#2F2520]">
                  <Sparkles className="w-3 h-3 text-[#9A4E50] shrink-0" />
                  <span className="truncate">{kit.label}</span>
                </div>
                <p className="hidden sm:block text-[10px] text-[#6B5B53] mt-0.5 leading-snug">
                  {kit.description}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="hidden sm:block px-3 py-2 border-t border-[#E2D6C7]/70 text-[10px] text-[#6B5B53] leading-snug shrink-0">
        Tap any item on the left to drop it right in the center of your book.
      </p>
    </aside>
  );
}
