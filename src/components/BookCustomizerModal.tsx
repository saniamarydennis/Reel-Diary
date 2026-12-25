import {useState} from 'react';
import {Check, Globe, Lock, X} from 'lucide-react';
import {
  COVER_SWATCHES,
  PAGE_TEXTURE_OPTIONS,
  SPINE_DESIGN_OPTIONS,
  TITLE_FONT_OPTIONS,
  type MovieBook,
  type PageTexture,
  type SpineDesign,
  type TitleFont,
} from '../types';
import {BookCoverCard, BookSpine} from './BookSpineAndCover';

interface BookCustomizerModalProps {
  book: MovieBook;
  onClose: () => void;
  onSave: (
    bookId: string,
    customization: {
      coverColor: string;
      spineColor: string;
      accentColor: string;
      spineDesign: SpineDesign;
      titleFont: TitleFont;
      pageTexture: PageTexture;
      isPublic: boolean;
    },
  ) => Promise<void>;
}

export function BookCustomizerModal({book, onClose, onSave}: BookCustomizerModalProps) {
  const [coverColor, setCoverColor] = useState(book.coverColor);
  const [spineColor, setSpineColor] = useState(book.spineColor);
  const [accentColor, setAccentColor] = useState(book.accentColor);
  const [spineDesign, setSpineDesign] = useState<SpineDesign>(book.spineDesign);
  const [titleFont, setTitleFont] = useState<TitleFont>(book.titleFont);
  const [pageTexture, setPageTexture] = useState<PageTexture>(book.pageTexture);
  const [isPublic, setIsPublic] = useState(book.isPublic);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const previewBook: MovieBook = {
    ...book,
    coverColor,
    spineColor,
    accentColor,
    spineDesign,
    titleFont,
    pageTexture,
    isPublic,
  };

  async function handleSave() {
    setSaving(true);
    setError('');
    try {
      await onSave(book.id, {
        coverColor,
        spineColor,
        accentColor,
        spineDesign,
        titleFont,
        pageTexture,
        isPublic,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save customization.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2F2520]/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Customize ${book.title}`}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-3xl max-h-[92vh] bg-[#FFFDF9] rounded-t-3xl sm:rounded-2xl shadow-[0_24px_60px_-20px_rgba(47,37,32,0.45)] border border-[#E2D6C7] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-[#E2D6C7] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="book-font-fraunces text-xl sm:text-2xl font-semibold text-[#2F2520]">
              Customize Book
            </h2>
            <p className="text-xs sm:text-sm text-[#6B5B53] truncate max-w-[260px] sm:max-w-md">
              {book.title} {book.year ? `· ${book.year}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customizer"
            className="w-10 h-10 rounded-full hover:bg-[#F2EAE0] text-[#6B5B53] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-7">
          {/* Live Preview Column */}
          <div className="flex flex-col items-center justify-start gap-5 md:sticky md:top-0">
            <div className="w-full rounded-2xl bg-[#F2EAE0]/70 p-5 flex items-end justify-center gap-5 border border-[#E2D6C7]/70">
              <div className="flex flex-col items-center gap-2">
                <BookSpine book={previewBook} onOpen={() => {}} heightClass="h-48" />
                <span className="text-[11px] text-[#6B5B53]">Spine</span>
              </div>
              <div className="w-32 flex flex-col items-center gap-2">
                <BookCoverCard book={previewBook} onOpen={() => {}} />
                <span className="text-[11px] text-[#6B5B53]">Cover</span>
              </div>
            </div>

            {/* Paper texture mini-preview */}
            <div
              className={`w-full rounded-xl p-3.5 border border-[#E2D6C7] paper-texture-${pageTexture}`}
            >
              <p className="book-font-caveat text-lg text-[#2F2520] leading-snug">
                “Every frame is a keepsake.”
              </p>
              <p className="text-[11px] text-[#6B5B53] mt-1">Inside paper preview</p>
            </div>
          </div>

          {/* Controls Column */}
          <div className="space-y-6">
            {/* Curated Color Palettes */}
            <section>
              <h3 className="text-sm font-semibold text-[#2F2520] mb-2.5">
                Cover &amp; Spine Palette
              </h3>
              <div className="grid grid-cols-5 gap-2.5">
                {COVER_SWATCHES.map((swatch) => {
                  const selected =
                    coverColor.toLowerCase() === swatch.cover.toLowerCase() &&
                    spineColor.toLowerCase() === swatch.spine.toLowerCase();
                  return (
                    <button
                      key={swatch.label}
                      type="button"
                      onClick={() => {
                        setCoverColor(swatch.cover);
                        setSpineColor(swatch.spine);
                        setAccentColor(swatch.accent);
                      }}
                      title={swatch.label}
                      aria-label={swatch.label}
                      className={`relative h-11 rounded-lg overflow-hidden cursor-pointer border-2 transition-transform hover:scale-105 ${
                        selected ? 'border-[#2F2520] shadow-sm' : 'border-transparent'
                      }`}
                    >
                      <span
                        className="absolute inset-y-0 left-0 w-1/3"
                        style={{backgroundColor: swatch.spine}}
                      />
                      <span
                        className="absolute inset-y-0 right-0 w-2/3"
                        style={{backgroundColor: swatch.cover}}
                      />
                      {selected && (
                        <span className="relative z-10 flex items-center justify-center w-full h-full">
                          <Check
                            className="w-4 h-4 drop-shadow"
                            style={{color: swatch.accent}}
                          />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Fine-tune individual hex pickers */}
              <div className="mt-4 grid grid-cols-3 gap-3">
                <label className="flex items-center gap-2 text-xs text-[#6B5B53] bg-[#FAF5EC] rounded-lg px-2.5 py-2 border border-[#E2D6C7] cursor-pointer">
                  <input
                    type="color"
                    value={coverColor}
                    onChange={(e) => setCoverColor(e.target.value)}
                    className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                  />
                  <span className="truncate">Cover</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-[#6B5B53] bg-[#FAF5EC] rounded-lg px-2.5 py-2 border border-[#E2D6C7] cursor-pointer">
                  <input
                    type="color"
                    value={spineColor}
                    onChange={(e) => setSpineColor(e.target.value)}
                    className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                  />
                  <span className="truncate">Spine</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-[#6B5B53] bg-[#FAF5EC] rounded-lg px-2.5 py-2 border border-[#E2D6C7] cursor-pointer">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                  />
                  <span className="truncate">Title ink</span>
                </label>
              </div>
            </section>

            {/* Spine Design */}
            <section>
              <h3 className="text-sm font-semibold text-[#2F2520] mb-2.5">Spine Design</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {SPINE_DESIGN_OPTIONS.map((opt) => {
                  const active = spineDesign === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSpineDesign(opt.id)}
                      className={`text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F5E6E4] border-[#9A4E50] text-[#2F2520]'
                          : 'bg-[#FAF5EC] border-[#E2D6C7] text-[#6B5B53] hover:border-[#C98A8B]'
                      }`}
                    >
                      <div className="text-xs font-semibold">{opt.label}</div>
                      <div className="text-[11px] opacity-80 leading-snug mt-0.5">
                        {opt.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Title Font */}
            <section>
              <h3 className="text-sm font-semibold text-[#2F2520] mb-2.5">Title Font</h3>
              <div className="flex flex-wrap gap-2">
                {TITLE_FONT_OPTIONS.map((font) => {
                  const active = titleFont === font.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => setTitleFont(font.id)}
                      className={`px-3.5 py-2 min-h-[40px] rounded-xl border transition-colors cursor-pointer ${
                        font.className
                      } ${
                        active
                          ? 'bg-[#E7EEE6] border-[#4B664D] text-[#2F2520]'
                          : 'bg-[#FAF5EC] border-[#E2D6C7] text-[#6B5B53] hover:border-[#8BA38C]'
                      } ${font.id === 'caveat' || font.id === 'patrick' ? 'text-lg leading-none' : 'text-sm'}`}
                    >
                      {font.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Page Paper Texture */}
            <section>
              <h3 className="text-sm font-semibold text-[#2F2520] mb-2.5">
                Inside Paper Texture
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {PAGE_TEXTURE_OPTIONS.map((tex) => {
                  const active = pageTexture === tex.id;
                  return (
                    <button
                      key={tex.id}
                      type="button"
                      onClick={() => setPageTexture(tex.id)}
                      className={`px-2 py-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                        active
                          ? 'border-[#9A4E50] bg-[#F5E6E4]/60 text-[#2F2520]'
                          : 'border-[#E2D6C7] bg-[#FAF5EC] text-[#6B5B53] hover:border-[#C98A8B]'
                      }`}
                    >
                      <span
                        className="block w-full h-5 rounded-md mb-1.5 border border-[#E2D6C7]"
                        style={{backgroundColor: tex.swatch}}
                      />
                      <span className="text-[11px] font-medium block truncate">
                        {tex.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Privacy Toggle */}
            <section className="flex items-center justify-between gap-4 pt-3 border-t border-[#E2D6C7]">
              <div>
                <h3 className="text-sm font-semibold text-[#2F2520]">Shelf Visibility</h3>
                <p className="text-xs text-[#6B5B53]">
                  {isPublic
                    ? 'Friends and visitors can view this book on your shelf.'
                    : 'Only you can open and read this movie diary.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPublic((p) => !p)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isPublic
                    ? 'bg-[#E7EEE6] border-[#4B664D] text-[#2F2520]'
                    : 'bg-[#F2EAE0] border-[#C9BCA6] text-[#2F2520]'
                }`}
              >
                {isPublic ? (
                  <>
                    <Globe className="w-3.5 h-3.5 text-[#4B664D]" />
                    <span>Public</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-[#6B5B53]" />
                    <span>Private</span>
                  </>
                )}
              </button>
            </section>

            {error && (
              <p className="text-xs text-[#8A2E32] bg-[#FBEAEA] border border-[#E5B8B8] rounded-lg px-3 py-2">
                {error}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-7 py-4 border-t border-[#E2D6C7] bg-[#FAF5EC] flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 min-h-[42px] rounded-xl text-sm font-medium text-[#6B5B53] hover:text-[#2F2520] hover:bg-[#F2EAE0] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 min-h-[42px] rounded-xl bg-[#9A4E50] hover:bg-[#833F41] disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Book Style'}
          </button>
        </div>
      </div>
    </div>
  );
}
