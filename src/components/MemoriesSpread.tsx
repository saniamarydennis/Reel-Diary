import {useEffect, useRef, useState} from 'react';
import {
  Grid2x2,
  ImagePlus,
  Link2,
  Loader2,
  Palette,
  RotateCw,
  Shuffle,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  MEMORY_KIND_LABELS,
  type MemoriesLayout,
  type MemoryItem,
  type MemoryKind,
  type PaletteSwatch,
} from '../types';
import {readImageAsDataUrl} from '../services/localDiaryStore';
import {extractDominantPalette} from '../services/paletteExtractor';

interface MemoriesSpreadProps {
  bookId: string;
  posterUrl: string;
  movieTitle: string;
  memories: MemoryItem[];
  layout: MemoriesLayout;
  dominantPalette?: PaletteSwatch[];
  canEdit: boolean;
  onSave: (
    nextMemories: MemoryItem[],
    nextLayout: MemoriesLayout,
    nextPalette?: PaletteSwatch[],
  ) => Promise<void>;
}

export function MemoriesSpread({
  posterUrl,
  movieTitle,
  memories,
  layout,
  dominantPalette,
  canEdit,
  onSave,
}: MemoriesSpreadProps) {
  const [items, setItems] = useState<MemoryItem[]>(memories);
  const [currentLayout, setCurrentLayout] = useState<MemoriesLayout>(layout);
  const [palette, setPalette] = useState<PaletteSwatch[]>(dominantPalette ?? []);
  const [extractingPalette, setExtractingPalette] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [kind, setKind] = useState<MemoryKind>('favorite-scene');
  const [caption, setCaption] = useState('');
  const [timestampNote, setTimestampNote] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [lightbox, setLightbox] = useState<MemoryItem | null>(null);
  const [dirty, setDirty] = useState(false);

  const boardRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cardElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const rafRef = useRef<number | null>(null);
  const dragRef = useRef<{
    id: string;
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    rotation: number;
    rectWidth: number;
    rectHeight: number;
    lastNextX: number;
    lastNextY: number;
    dxPx: number;
    dyPx: number;
    el: HTMLDivElement;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  function addMemoryObject(url: string, overrideKind?: MemoryKind, overrideCaption?: string) {
    if (items.length >= 12) {
      setError('You can keep up to 12 photos and screenshots per movie book.');
      return;
    }
    const nextItem: MemoryItem = {
      id: `mem-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      url,
      caption: (overrideCaption ?? caption).trim() || `${MEMORY_KIND_LABELS[overrideKind ?? kind]}`,
      kind: overrideKind ?? kind,
      timestampNote: timestampNote.trim(),
      x: 8 + ((items.length * 19) % 52),
      y: 8 + ((items.length * 16) % 44),
      rotation: ((items.length % 5) - 2) * 3,
    };
    const next = [...items, nextItem];
    setItems(next);
    setCaption('');
    setTimestampNote('');
    setUrlInput('');
    setError('');
    setShowAddForm(false);
    setDirty(true);
  }

  async function runPaletteExtraction(imageSrc: string) {
    setExtractingPalette(true);
    try {
      const res = await extractDominantPalette(imageSrc, 5);
      if (res.palette.length > 0) {
        setPalette(res.palette);
        setDirty(true);
      }
    } finally {
      setExtractingPalette(false);
    }
  }

  async function handleFileUpload(file: File | undefined) {
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const dataUrl = await readImageAsDataUrl(file);
      addMemoryObject(dataUrl);
      await runPaletteExtraction(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handleUrlAdd(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = urlInput.trim();
    if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://') && !cleaned.startsWith('/')) {
      setError('Please enter a valid http(s) image URL.');
      return;
    }
    addMemoryObject(cleaned);
  }

  function handleQuickAddPoster() {
    if (!posterUrl) {
      setError('This book does not have a poster URL yet.');
      return;
    }
    addMemoryObject(posterUrl, 'poster', `${movieTitle} — Poster`);
  }

  function handleRemove(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setDirty(true);
  }

  function handleRotate(id: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {...item, rotation: item.rotation >= 12 ? -12 : item.rotation + 4}
          : item,
      ),
    );
    setDirty(true);
  }

  function flushPolaroidTransform() {
    rafRef.current = null;
    const drag = dragRef.current;
    if (!drag) return;
    drag.el.style.transform = `translate3d(${drag.dxPx}px, ${drag.dyPx}px, 0) rotate(${drag.rotation}deg)`;
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>, item: MemoryItem) {
    if (!canEdit || currentLayout !== 'polaroid' || !boardRef.current) return;
    if ((e.target as HTMLElement).closest('button')) return;
    const el = cardElsRef.current.get(item.id);
    if (!el) return;
    const rect = boardRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture failures
    }

    el.style.willChange = 'transform';
    el.style.zIndex = '35';

    dragRef.current = {
      id: item.id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x,
      origY: item.y,
      rotation: item.rotation,
      rectWidth: rect.width,
      rectHeight: rect.height,
      lastNextX: item.x,
      lastNextY: item.y,
      dxPx: 0,
      dyPx: 0,
      el,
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

    const nextX = Math.max(2, Math.min(62, drag.origX + (rawDxPx / drag.rectWidth) * 100));
    const nextY = Math.max(2, Math.min(58, drag.origY + (rawDyPx / drag.rectHeight) * 100));
    drag.lastNextX = nextX;
    drag.lastNextY = nextY;
    drag.dxPx = ((nextX - drag.origX) / 100) * drag.rectWidth;
    drag.dyPx = ((nextY - drag.origY) / 100) * drag.rectHeight;

    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(flushPolaroidTransform);
    }
  }

  function handlePointerUp(e?: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    if (e && e.pointerId !== drag.pointerId) return;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const {id, lastNextX, lastNextY, rotation, moved, el} = drag;
    dragRef.current = null;

    el.style.willChange = '';
    el.style.zIndex = '';
    el.style.transform = `rotate(${rotation}deg)`;

    if (moved) {
      el.style.left = `${lastNextX}%`;
      el.style.top = `${lastNextY}%`;
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? {...item, x: lastNextX, y: lastNextY} : item,
        ),
      );
      setDirty(true);
    }
  }

  async function handleSaveChanges() {
    setSaving(true);
    setError('');
    try {
      await onSave(items, currentLayout, palette.length > 0 ? palette : undefined);
      setDirty(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save memories.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-xl bg-[#2F2520]/6 gap-1">
          <button
            type="button"
            onClick={() => {
              setCurrentLayout('polaroid');
              setDirty(true);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              currentLayout === 'polaroid'
                ? 'bg-[#FFFDF9] text-[#2F2520] shadow-xs'
                : 'text-[#6B5B53] hover:text-[#2F2520]'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            Polaroids
          </button>
          <button
            type="button"
            onClick={() => {
              setCurrentLayout('collage');
              setDirty(true);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              currentLayout === 'collage'
                ? 'bg-[#FFFDF9] text-[#2F2520] shadow-xs'
                : 'text-[#6B5B53] hover:text-[#2F2520]'
            }`}
          >
            <Grid2x2 className="w-3.5 h-3.5" />
            Collage
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canEdit && (
            <>
              <button
                type="button"
                onClick={() => setShowAddForm((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-[#9A4E50] hover:bg-[#833F41] text-white text-xs font-medium cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                Add Photo / Scene
              </button>
              {posterUrl && (
                <button
                  type="button"
                  onClick={handleQuickAddPoster}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-[#E7EEE6] hover:bg-[#D9E5D8] text-[#2F2520] text-xs font-medium cursor-pointer"
                >
                  Add Poster
                </button>
              )}
              {dirty && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveChanges}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-[#4B664D] hover:bg-[#3C533E] text-white text-xs font-medium cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Memories'}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Extracted Dominant Color Palette Strip */}
      {(palette.length > 0 || (canEdit && (items.length > 0 || posterUrl))) && (
        <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 border-y border-[#E2D6C7]/75">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6B5B53]">
              <Palette className="w-3.5 h-3.5 text-[#9A4E50]" />
              Color palette
            </span>
            {palette.length > 0 ? (
              <div className="flex flex-wrap items-center gap-3">
                {palette.map((swatch) => (
                  <span
                    key={`${swatch.hex}-${swatch.family}`}
                    className="inline-flex items-center gap-1.5 text-[11px] text-[#2F2520] tabular-nums"
                    title={`${swatch.family} · ${swatch.mood}`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-sm border border-[#2F2520]/15 shrink-0"
                      style={{backgroundColor: swatch.hex}}
                    />
                    <span className="font-mono text-[10px]">{swatch.hex}</span>
                    <span className="text-[#6B5B53]">{Math.round(swatch.weight * 100)}%</span>
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-[11px] text-[#6B5B53]">
                Upload a photo or ticket stub to cluster dominant tones.
              </span>
            )}
          </div>
          {canEdit && (items[0]?.url || posterUrl) && (
            <button
              type="button"
              disabled={extractingPalette}
              onClick={() => runPaletteExtraction(items[0]?.url || posterUrl)}
              className="text-[11px] font-medium text-[#9A4E50] hover:underline disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {extractingPalette ? 'Extracting...' : palette.length > 0 ? 'Refresh palette' : 'Extract palette'}
            </button>
          )}
        </div>
      )}

      {/* Add Photo / Screenshot Drawer */}
      {showAddForm && canEdit && (
        <div className="rounded-xl bg-[#FFFDF9] border border-[#E2D6C7] p-4 space-y-3 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              aria-label="Photo category"
              value={kind}
              onChange={(e) => setKind(e.target.value as MemoryKind)}
              className="px-3 py-2 rounded-lg bg-[#FAF5EC] border border-[#E2D6C7] text-xs text-[#2F2520]"
            >
              {(Object.keys(MEMORY_KIND_LABELS) as MemoryKind[]).map((k) => (
                <option key={k} value={k}>
                  {MEMORY_KIND_LABELS[k]}
                </option>
              ))}
            </select>
            <input
              type="text"
              maxLength={140}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Caption (e.g. Opening title card)"
              className="px-3 py-2 rounded-lg bg-[#FAF5EC] border border-[#E2D6C7] text-xs text-[#2F2520]"
            />
            <input
              type="text"
              maxLength={24}
              value={timestampNote}
              onChange={(e) => setTimestampNote(e.target.value)}
              placeholder="Timestamp / Note (e.g. 00:42)"
              className="px-3 py-2 rounded-lg bg-[#FAF5EC] border border-[#E2D6C7] text-xs text-[#2F2520]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            {/* Upload file from device */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files?.[0])}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-3 rounded-lg border border-dashed border-[#9A4E50]/60 bg-[#F5E6E4]/40 hover:bg-[#F5E6E4]/80 text-xs font-medium text-[#2F2520] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#9A4E50]" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 text-[#9A4E50]" />
                    Upload Photo or Screenshot
                  </>
                )}
              </button>
            </div>

            {/* Or paste URL */}
            <form onSubmit={handleUrlAdd} className="flex gap-1.5">
              <div className="relative flex-1">
                <Link2 className="w-3.5 h-3.5 text-[#6B5B53] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Or paste screenshot URL..."
                  className="w-full pl-8 pr-2.5 py-2.5 rounded-lg bg-[#FAF5EC] border border-[#E2D6C7] text-xs text-[#2F2520]"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-[#2F2520] text-white text-xs font-medium cursor-pointer shrink-0"
              >
                Add
              </button>
            </form>
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs text-[#8A2E32] bg-[#FBEAEA] border border-[#E5B8B8] rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Memories Display */}
      {items.length === 0 ? (
        <div className="min-h-[260px] rounded-xl border border-dashed border-[#D6C7B5] flex flex-col items-center justify-center p-8 text-center">
          <ImagePlus className="w-8 h-8 text-[#C98A8B] mb-2" />
          <p className="book-font-caveat text-2xl text-[#2F2520]">
            No memories taped in yet
          </p>
          <p className="text-xs text-[#6B5B53] mt-1 max-w-sm">
            Upload your favorite movie scene, the opening title card, ticket stub photos, or screenshots.
          </p>
        </div>
      ) : currentLayout === 'polaroid' ? (
        <div
          ref={boardRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative min-h-[380px] sm:min-h-[430px] rounded-xl border border-[#E2D6C7]/70 bg-[#2F2520]/[0.025] overflow-hidden select-none"
        >
          {items.map((item) => (
            <div
              key={item.id}
              ref={(node) => {
                if (node) {
                  cardElsRef.current.set(item.id, node);
                } else {
                  cardElsRef.current.delete(item.id);
                }
              }}
              onPointerDown={(e) => handlePointerDown(e, item)}
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                transform: `rotate(${item.rotation}deg)`,
              }}
              className={`absolute w-40 sm:w-48 polaroid-frame ${
                canEdit ? 'touch-none cursor-grab active:cursor-grabbing active:z-30' : 'cursor-pointer'
              }`}
            >
              {/* Cute pastel washi tape strip holding the polaroid */}
              <span
                aria-hidden="true"
                className="washi-tape-edge absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 opacity-85"
                style={{
                  background:
                    item.kind === 'title-card'
                      ? 'rgba(139,163,140,0.7)'
                      : 'rgba(201,138,139,0.68)',
                }}
              />

              <button
                type="button"
                onClick={() => setLightbox(item)}
                className="block w-full aspect-[4/3] overflow-hidden bg-[#F2EAE0] cursor-zoom-in"
              >
                <img
                  src={item.url}
                  alt={item.caption}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover pointer-events-none"
                />
              </button>

              <div className="mt-2">
                <p className="book-font-caveat text-lg leading-tight text-[#2F2520] line-clamp-2">
                  {item.caption}
                </p>
                <div className="text-[10px] text-[#6B5B53] mt-0.5 flex items-center gap-1">
                  <span>{MEMORY_KIND_LABELS[item.kind]}</span>
                  {item.timestampNote && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.timestampNote}</span>
                    </>
                  )}
                </div>
              </div>

              {canEdit && (
                <div className="absolute -top-2 -right-2 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleRotate(item.id)}
                    aria-label="Tilt polaroid"
                    className="w-6 h-6 rounded-full bg-[#FFFDF9] border border-[#E2D6C7] text-[#6B5B53] hover:text-[#2F2520] flex items-center justify-center shadow-xs cursor-pointer"
                  >
                    <RotateCw className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    aria-label="Remove memory"
                    className="w-6 h-6 rounded-full bg-[#FFFDF9] border border-[#E2D6C7] text-[#9A4E50] hover:bg-[#FBEAEA] flex items-center justify-center shadow-xs cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
          {canEdit && (
            <p className="absolute bottom-2 right-3 text-[11px] text-[#6B5B53]/80 pointer-events-none">
              Drag polaroids to arrange
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {items.map((item) => (
            <figure
              key={item.id}
              className="relative group bg-[#FFFDF9] rounded-lg p-2 pb-3 shadow-[0_6px_16px_-8px_rgba(47,37,32,0.22)] border border-[#E2D6C7]/70"
            >
              <button
                type="button"
                onClick={() => setLightbox(item)}
                className="block w-full aspect-[4/3] rounded overflow-hidden bg-[#F2EAE0] cursor-zoom-in"
              >
                <img
                  src={item.url}
                  alt={item.caption}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>
              <figcaption className="mt-2 px-1">
                <p className="book-font-caveat text-lg leading-tight text-[#2F2520] line-clamp-2">
                  {item.caption}
                </p>
                <div className="text-[10px] text-[#6B5B53] mt-0.5 flex items-center gap-1">
                  <span>{MEMORY_KIND_LABELS[item.kind]}</span>
                  {item.timestampNote && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.timestampNote}</span>
                    </>
                  )}
                </div>
              </figcaption>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  aria-label="Remove memory"
                  className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 w-7 h-7 rounded-full bg-[#FFFDF9]/95 border border-[#E2D6C7] text-[#9A4E50] flex items-center justify-center shadow-sm cursor-pointer transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </figure>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[70] bg-[#1F1815]/88 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-3xl w-full bg-[#FFFDF9] rounded-2xl p-4 sm:p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="book-font-caveat text-2xl text-[#2F2520] leading-tight">
                  {lightbox.caption}
                </p>
                <p className="text-xs text-[#6B5B53]">
                  {MEMORY_KIND_LABELS[lightbox.kind]}
                  {lightbox.timestampNote ? ` · ${lightbox.timestampNote}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close photo"
                className="w-9 h-9 rounded-full hover:bg-[#F2EAE0] flex items-center justify-center text-[#6B5B53] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightbox.url}
              alt={lightbox.caption}
              referrerPolicy="no-referrer"
              className="w-full max-h-[70vh] object-contain rounded-lg bg-[#F2EAE0]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
