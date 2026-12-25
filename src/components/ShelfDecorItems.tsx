import type {ShelfDecorId} from '../types';

export function FairyLightsStrand() {
  const bulbs = [8, 17, 26, 35, 44, 53, 62, 71, 80, 89];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-1 left-2 right-2 h-11 z-10 overflow-visible"
    >
      <svg
        viewBox="0 0 100 18"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        <path
          d="M 0 3 Q 25 14 50 5 T 100 3"
          fill="none"
          stroke="#6B5B53"
          strokeWidth="0.45"
          strokeOpacity="0.6"
        />
        {bulbs.map((x, i) => {
          const y = i % 2 === 0 ? 7.5 + (i % 3) : 6.2 + ((i + 1) % 3);
          return (
            <g key={x} className="fairy-glow" style={{animationDelay: `${i * 0.35}s`}}>
              <circle cx={x} cy={y} r="3.2" fill="#FBE5A2" fillOpacity="0.32" />
              <circle cx={x} cy={y} r="1.3" fill="#FFF7D6" stroke="#D9A85B" strokeWidth="0.25" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ShelfDecorItem({id}: {id: ShelfDecorId}) {
  switch (id) {
    case 'potted-fern':
      return (
        <svg viewBox="0 0 64 76" className="w-12 h-14 sm:w-14 sm:h-16 drop-shadow-sm shrink-0" aria-label="Potted fern">
          <path d="M22 46 L42 46 L38 72 L26 72 Z" fill="#C48870" stroke="#7A4C3C" strokeWidth="1.5" />
          <rect x="20" y="42" width="24" height="6" rx="2" fill="#D49B84" stroke="#7A4C3C" strokeWidth="1.5" />
          <path d="M32 42 Q22 24 10 20 Q20 26 27 42" fill="#6D8C6D" />
          <path d="M32 42 Q42 22 54 18 Q44 26 36 42" fill="#5D7B5E" />
          <path d="M32 42 Q28 18 22 8 Q26 22 31 42" fill="#7FA07F" />
          <path d="M32 42 Q38 16 44 10 Q38 22 33 42" fill="#6E8E6E" />
          <path d="M32 42 Q16 32 8 34 Q18 35 28 42" fill="#89A988" />
        </svg>
      );
    case 'trailing-ivy':
      return (
        <svg viewBox="0 0 58 84" className="w-11 h-16 sm:w-12 sm:h-18 drop-shadow-sm shrink-0" aria-label="Trailing ivy">
          <path d="M18 20 L40 20 L37 42 L21 42 Z" fill="#E8DCCB" stroke="#8C7A68" strokeWidth="1.5" />
          <path d="M24 22 Q16 42 18 68" fill="none" stroke="#4B664D" strokeWidth="1.8" />
          <path d="M34 22 Q42 40 38 74" fill="none" stroke="#4B664D" strokeWidth="1.8" />
          {[30, 42, 54, 65].map((y, i) => (
            <ellipse key={y} cx={i % 2 === 0 ? 18 : 22} cy={y} rx="5" ry="3.2" transform={`rotate(${i % 2 === 0 ? -25 : 22} ${i % 2 === 0 ? 18 : 22} ${y})`} fill="#6D8E6E" />
          ))}
          {[28, 40, 52, 64, 73].map((y, i) => (
            <ellipse key={`r${y}`} cx={i % 2 === 0 ? 37 : 41} cy={y} rx="5" ry="3.2" transform={`rotate(${i % 2 === 0 ? 28 : -20} ${i % 2 === 0 ? 37 : 41} ${y})`} fill="#5D7C5E" />
          ))}
        </svg>
      );
    case 'cactus':
      return (
        <svg viewBox="0 0 54 70" className="w-10 h-13 sm:w-12 sm:h-14 drop-shadow-sm shrink-0" aria-label="Cactus">
          <path d="M15 44 L39 44 L35 66 L19 66 Z" fill="#C98A8B" stroke="#7A4C4D" strokeWidth="1.5" />
          <rect x="13" y="40" width="28" height="6" rx="2" fill="#D9A3A3" stroke="#7A4C4D" strokeWidth="1.5" />
          <rect x="21" y="14" width="12" height="27" rx="6" fill="#6F8F70" stroke="#415A42" strokeWidth="1.4" />
          <path d="M21 27 Q12 27 12 20 Q12 16 15 16 Q17 16 17 20 L21 22" fill="#6F8F70" stroke="#415A42" strokeWidth="1.3" />
          <path d="M33 24 Q42 24 42 17 Q42 13 39 13 Q37 13 37 17 L33 19" fill="#6F8F70" stroke="#415A42" strokeWidth="1.3" />
          <circle cx="27" cy="12" r="3" fill="#E9B1B1" />
        </svg>
      );
    case 'vintage-camera':
      return (
        <svg viewBox="0 0 72 56" className="w-14 h-11 sm:w-16 sm:h-12 drop-shadow-sm shrink-0" aria-label="Vintage film camera">
          <rect x="20" y="12" width="16" height="8" rx="2" fill="#C9BAA7" stroke="#4E4038" strokeWidth="1.5" />
          <rect x="46" y="14" width="10" height="6" rx="1.5" fill="#B88E68" stroke="#4E4038" strokeWidth="1.3" />
          <rect x="10" y="18" width="52" height="32" rx="5" fill="#EFE7DA" stroke="#4E4038" strokeWidth="1.6" />
          <rect x="10" y="29" width="52" height="16" fill="#6B5B53" opacity="0.22" />
          <circle cx="36" cy="34" r="11" fill="#4E4038" stroke="#2F2520" strokeWidth="1.5" />
          <circle cx="36" cy="34" r="7" fill="#7D8C96" />
          <circle cx="33.5" cy="31.5" r="2.2" fill="#FFFDF8" opacity="0.8" />
          <circle cx="52" cy="24" r="2.2" fill="#9A4E50" />
        </svg>
      );
    case 'tea-cup':
      return (
        <svg viewBox="0 0 60 52" className="w-12 h-10 sm:w-14 sm:h-11 drop-shadow-sm shrink-0" aria-label="Warm tea cup">
          <path d="M22 14 Q20 9 23 5" fill="none" stroke="#B7A99B" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M32 13 Q30 8 33 4" fill="none" stroke="#B7A99B" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M40 24 Q49 24 49 31 Q49 38 40 38" fill="none" stroke="#7A6A5E" strokeWidth="2.5" />
          <path d="M14 21 L42 21 L39 40 Q38 44 33 44 L23 44 Q18 44 17 40 Z" fill="#F5E6E4" stroke="#7A5A58" strokeWidth="1.5" />
          <ellipse cx="28" cy="46" rx="18" ry="3.5" fill="#EDE2D4" stroke="#7A6A5E" strokeWidth="1.4" />
        </svg>
      );
    case 'candle':
      return (
        <svg viewBox="0 0 46 66" className="w-9 h-12 sm:w-10 sm:h-14 drop-shadow-sm shrink-0" aria-label="Lit candle">
          <circle cx="23" cy="14" r="10" fill="#FBE4A0" opacity="0.35" className="fairy-glow" />
          <path d="M23 7 Q28 14 23 19 Q18 14 23 7 Z" fill="#F5B85A" stroke="#C97F36" strokeWidth="0.8" />
          <rect x="22" y="19" width="2" height="5" fill="#4A3931" />
          <rect x="14" y="24" width="18" height="32" rx="3" fill="#FFF7EA" stroke="#B8A38F" strokeWidth="1.4" />
          <path d="M14 28 Q18 33 21 28 Q25 36 28 29 Q30 32 32 28" fill="#F2E4CE" />
          <rect x="9" y="56" width="28" height="6" rx="3" fill="#B9926E" stroke="#6B5038" strokeWidth="1.3" />
        </svg>
      );
    case 'sleepy-cat':
      return (
        <svg viewBox="0 0 68 54" className="w-13 h-10 sm:w-16 sm:h-12 drop-shadow-sm shrink-0" aria-label="Sleepy cat figurine">
          <path d="M16 44 Q14 26 32 26 Q52 26 52 44 Z" fill="#E8D8C8" stroke="#6B5B53" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="11" fill="#E8D8C8" stroke="#6B5B53" strokeWidth="1.5" />
          <path d="M15 18 L14 8 L22 14 Z" fill="#E8D8C8" stroke="#6B5B53" strokeWidth="1.4" />
          <path d="M26 14 L33 8 L33 18 Z" fill="#E8D8C8" stroke="#6B5B53" strokeWidth="1.4" />
          <path d="M18 24 Q20.5 26 23 24" fill="none" stroke="#5A4A42" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M25 24 Q27.5 26 30 24" fill="none" stroke="#5A4A42" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M51 39 Q60 36 58 46 Q55 49 48 45" fill="none" stroke="#6B5B53" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="27.5" r="1.3" fill="#C98A8B" />
        </svg>
      );
    case 'vinyl-stack':
      return (
        <svg viewBox="0 0 70 46" className="w-14 h-9 sm:w-16 sm:h-11 drop-shadow-sm shrink-0" aria-label="Vinyl records">
          <circle cx="38" cy="23" r="17" fill="#3A302C" stroke="#1F1815" strokeWidth="1.4" />
          <circle cx="38" cy="23" r="11" fill="none" stroke="#5A4C45" strokeWidth="0.7" />
          <circle cx="38" cy="23" r="5.5" fill="#C98A8B" />
          <circle cx="38" cy="23" r="1.5" fill="#FFFDF8" />
          <rect x="8" y="6" width="30" height="34" rx="2" fill="#8FA48F" stroke="#4B664D" strokeWidth="1.5" />
          <circle cx="23" cy="20" r="7" fill="#F2EAE0" opacity="0.85" />
          <rect x="13" y="31" width="20" height="3" rx="1" fill="#FFFDF8" opacity="0.8" />
        </svg>
      );
    case 'wildflowers':
      return (
        <svg viewBox="0 0 54 74" className="w-10 h-14 sm:w-12 sm:h-16 drop-shadow-sm shrink-0" aria-label="Dried wildflowers">
          <path d="M27 42 Q20 26 16 14" fill="none" stroke="#6E846E" strokeWidth="1.6" />
          <path d="M27 42 Q28 22 28 8" fill="none" stroke="#6E846E" strokeWidth="1.6" />
          <path d="M27 42 Q36 26 40 16" fill="none" stroke="#6E846E" strokeWidth="1.6" />
          <circle cx="16" cy="14" r="4.5" fill="#E3B2B1" />
          <circle cx="28" cy="9" r="5" fill="#F2DC9F" />
          <circle cx="40" cy="16" r="4.2" fill="#FFFDF8" stroke="#C9BCA6" strokeWidth="1" />
          <circle cx="22" cy="22" r="3" fill="#FFFDF8" />
          <path d="M20 42 L34 42 Q39 54 35 68 L19 68 Q15 54 20 42 Z" fill="#EFE7DA" stroke="#8E7B6B" strokeWidth="1.5" />
        </svg>
      );
    case 'fairy-lights':
      return null;
  }
}
