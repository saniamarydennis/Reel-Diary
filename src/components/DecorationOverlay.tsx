import {memo, useEffect, useRef} from 'react';
import {Minus, Plus, RotateCcw, RotateCw, Star, Trash2} from 'lucide-react';
import {WASHI_PATTERNS, type DecorationItem} from '../types';
import {DoodleArt, StickerArt} from './ScrapbookArt';

interface DecorationOverlayProps {
  items: DecorationItem[];
  interactive: boolean;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (nextItems: DecorationItem[]) => void;
}

interface ActiveDrag {
  id: string;
  pointerId: number;
  startX: number;
  startY: number;
  origX: number;
  origY: number;
  rectWidth: number;
  rectHeight: number;
  lastNextX: number;
  lastNextY: number;
  dxPx: number;
  dyPx: number;
  el: HTMLDivElement;
  moved: boolean;
}

export const DecorationOverlay = memo(function DecorationOverlay({
  items,
  interactive,
  selectedId,
  onSelect,
  onChange,
}: DecorationOverlayProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const itemElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const dragRef = useRef<ActiveDrag | null>(null);
  const rafRef = useRef<number | null>(null);
  const itemsRef = useRef(items);
  const onChangeRef = useRef(onChange);

  itemsRef.current = items;
  onChangeRef.current = onChange;

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  function flushDragTransform() {
    rafRef.current = null;
    const drag = dragRef.current;
    if (!drag) return;
    drag.el.style.transform = `translate3d(${drag.dxPx}px, ${drag.dyPx}px, 0)`;
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>, item: DecorationItem) {
    if (!interactive || !layerRef.current) return;
    if ((e.target as HTMLElement).closest('button[data-item-action="true"]')) return;
    e.stopPropagation();

    const wrapperEl = itemElsRef.current.get(item.id);
    if (!wrapperEl) return;

    const rect = layerRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture failures on unsupported pointers
    }

    onSelect(item.id);
    wrapperEl.style.willChange = 'transform';
    wrapperEl.style.zIndex = '50';

    dragRef.current = {
      id: item.id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x,
      origY: item.y,
      rectWidth: rect.width,
      rectHeight: rect.height,
      lastNextX: item.x,
      lastNextY: item.y,
      dxPx: 0,
      dyPx: 0,
      el: wrapperEl,
      moved: false,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;

    const rawDxPx = e.clientX - drag.startX;
    const rawDyPx = e.clientY - drag.startY;
    if (!drag.moved && Math.abs(rawDxPx) + Math.abs(rawDyPx) < 2) return;
    drag.moved = true;

    const nextX = Math.max(4, Math.min(96, drag.origX + (rawDxPx / drag.rectWidth) * 100));
    const nextY = Math.max(4, Math.min(96, drag.origY + (rawDyPx / drag.rectHeight) * 100));

    drag.lastNextX = nextX;
    drag.lastNextY = nextY;
    drag.dxPx = ((nextX - drag.origX) / 100) * drag.rectWidth;
    drag.dyPx = ((nextY - drag.origY) / 100) * drag.rectHeight;

    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(flushDragTransform);
    }
  }

  function finishDrag(e?: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    if (e && e.pointerId !== drag.pointerId) return;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const {id, lastNextX, lastNextY, moved, el} = drag;
    dragRef.current = null;

    el.style.willChange = '';
    el.style.zIndex = '';
    el.style.transform = '';

    if (moved) {
      el.style.left = `${lastNextX}%`;
      el.style.top = `${lastNextY}%`;
      onChangeRef.current(
        itemsRef.current.map((item) =>
          item.id === id ? {...item, x: lastNextX, y: lastNextY} : item,
        ),
      );
    }
  }

  function patchItem(id: string, patch: Partial<DecorationItem>) {
    onChange(items.map((item) => (item.id === id ? {...item, ...patch} : item)));
  }

  function removeItem(id: string) {
    onChange(items.filter((item) => item.id !== id));
    if (selectedId === id) onSelect(null);
  }

  return (
    <div
      ref={layerRef}
      onClick={() => interactive && onSelect(null)}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      className={`absolute inset-0 overflow-hidden rounded-xl ${
        interactive ? 'pointer-events-auto z-20' : 'pointer-events-none z-10'
      }`}
    >
      {items.map((item) => {
        const isSelected = interactive && item.id === selectedId;
        const washi =
          item.type === 'washi'
            ? WASHI_PATTERNS.find((w) => w.id === item.kind) || WASHI_PATTERNS[0]
            : null;
        const showToolbarBelow = item.y < 22;

        return (
          <div
            key={item.id}
            ref={(node) => {
              if (node) {
                itemElsRef.current.set(item.id, node);
              } else {
                itemElsRef.current.delete(item.id);
              }
            }}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${
              isSelected ? 'z-30' : 'z-20'
            }`}
          >
            {/* Floating Mini-Toolbar right beside the selected decoration */}
            {isSelected && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className={`absolute left-1/2 -translate-x-1/2 ${
                  showToolbarBelow ? 'top-full mt-2' : 'bottom-full mb-2'
                } flex items-center gap-0.5 px-1.5 py-1 rounded-full bg-[#2F2520] text-[#FFFDF9] shadow-md whitespace-nowrap z-40`}
              >
                <button
                  type="button"
                  data-item-action="true"
                  onClick={() => patchItem(item.id, {rotation: item.rotation - 12})}
                  aria-label="Rotate left"
                  title="Rotate left"
                  className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  data-item-action="true"
                  onClick={() => patchItem(item.id, {rotation: item.rotation + 12})}
                  aria-label="Rotate right"
                  title="Rotate right"
                  className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  data-item-action="true"
                  onClick={() =>
                    patchItem(item.id, {scale: Math.max(0.55, item.scale - 0.15)})
                  }
                  aria-label="Make smaller"
                  title="Smaller"
                  className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  data-item-action="true"
                  onClick={() =>
                    patchItem(item.id, {scale: Math.min(2, item.scale + 0.15)})
                  }
                  aria-label="Make larger"
                  title="Larger"
                  className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  data-item-action="true"
                  onClick={() => removeItem(item.id)}
                  aria-label="Remove item"
                  title="Remove"
                  className="p-1.5 rounded-full hover:bg-[#9A4E50] text-[#F5C6C6] hover:text-white cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div
              onPointerDown={(e) => handlePointerDown(e, item)}
              style={{
                transform: `rotate(${item.rotation}deg) scale(${item.scale})`,
              }}
              className={`select-none ${
                interactive
                  ? 'touch-none cursor-grab active:cursor-grabbing'
                  : ''
              } ${
                isSelected
                  ? 'ring-2 ring-dashed ring-[#9A4E50] ring-offset-2 rounded-md'
                  : interactive
                    ? 'hover:ring-1 hover:ring-dashed hover:ring-[#9A4E50]/60 rounded-md'
                    : ''
              }`}
            >
              {item.type === 'washi' && washi && (
                <div
                  className="w-28 h-6 washi-tape-edge opacity-90"
                  style={{background: washi.background}}
                />
              )}

              {item.type === 'star' && (
                <Star
                  className="w-9 h-9"
                  style={{fill: item.color, color: item.color}}
                />
              )}

              {item.type === 'sticker' && (
                <StickerArt kind={item.kind} color={item.color} />
              )}

              {item.type === 'doodle' && (
                <DoodleArt kind={item.kind} color={item.color} />
              )}

              {item.type === 'note' && (
                <div
                  style={{color: item.color}}
                  className={`px-2 py-1 max-w-[180px] text-left leading-tight ${
                    item.font === 'patrick'
                      ? 'book-font-patrick text-lg'
                      : 'book-font-caveat text-2xl font-semibold'
                  }`}
                >
                  {item.text}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
});
