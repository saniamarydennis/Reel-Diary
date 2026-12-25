import {Star} from 'lucide-react';

interface StarRatingProps {
  value: number;
  onChange?: (val: number) => void;
  size?: 'sm' | 'md' | 'lg';
}

export function StarRating({value, onChange, size = 'md'}: StarRatingProps) {
  const iconClass =
    size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <div className="inline-flex items-center gap-1" role="group" aria-label={`Rating ${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = value >= star;
        const half = !filled && value >= star - 0.5;
        if (!onChange) {
          return (
            <span key={star} className="relative inline-flex">
              <Star
                className={`${iconClass} ${
                  filled ? 'fill-[#C98A3A] text-[#C98A3A]' : 'text-[#D6C7B5]'
                }`}
              />
              {half && (
                <span className="absolute inset-0 overflow-hidden w-1/2">
                  <Star className={`${iconClass} fill-[#C98A3A] text-[#C98A3A]`} />
                </span>
              )}
            </span>
          );
        }

        return (
          <div key={star} className="relative inline-flex">
            <button
              type="button"
              onClick={() => onChange(value === star ? Math.max(0.5, star - 0.5) : star)}
              className="p-0.5 cursor-pointer hover:scale-110 transition-transform focus-visible:outline-2 focus-visible:outline-[#9A4E50] rounded"
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            >
              <Star
                className={`${iconClass} ${
                  filled
                    ? 'fill-[#C98A3A] text-[#C98A3A]'
                    : half
                      ? 'fill-[#C98A3A]/55 text-[#C98A3A]'
                      : 'text-[#D6C7B5] hover:text-[#C98A3A]/60'
                }`}
              />
            </button>
          </div>
        );
      })}
      <span className="ml-1.5 text-sm font-medium text-[#6B5B53] tabular-nums">
        {value.toFixed(1)}
      </span>
    </div>
  );
}
