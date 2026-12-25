export function StickerArt({kind, color}: {kind: string; color: string}) {
  switch (kind) {
    case 'ticket':
      return (
        <svg viewBox="0 0 88 46" className="w-16 h-9">
          <path
            d="M4 6 H84 V17 A6 6 0 0 0 84 29 V40 H4 V29 A6 6 0 0 0 4 17 Z"
            fill="#F5E6E4"
            stroke={color}
            strokeWidth="2"
          />
          <line x1="20" y1="9" x2="20" y2="37" stroke={color} strokeDasharray="3 3" strokeWidth="1.3" />
          <text x="51" y="21" textAnchor="middle" fill={color} fontSize="9" fontWeight="700" fontFamily="DM Sans, sans-serif">
            ADMIT
          </text>
          <text x="51" y="32" textAnchor="middle" fill={color} fontSize="8" fontFamily="DM Sans, sans-serif">
            ONE
          </text>
        </svg>
      );
    case 'clapper':
      return (
        <svg viewBox="0 0 60 56" className="w-12 h-11">
          <rect x="6" y="20" width="48" height="30" rx="4" fill="#3D3028" />
          <path d="M6 18 L52 8 L55 18 L9 26 Z" fill={color} />
          <path d="M16 16 L22 14 L24 23 L18 24 Z" fill="#FFFDF8" />
          <path d="M32 12 L38 11 L40 20 L34 21 Z" fill="#FFFDF8" />
          <rect x="13" y="31" width="34" height="3" rx="1.5" fill="#F2EAE0" opacity="0.7" />
          <rect x="13" y="39" width="22" height="3" rx="1.5" fill="#F2EAE0" opacity="0.55" />
        </svg>
      );
    case 'popcorn':
      return (
        <svg viewBox="0 0 54 64" className="w-11 h-12">
          <circle cx="18" cy="18" r="7" fill="#FFF6DC" stroke="#D1BA85" strokeWidth="1.2" />
          <circle cx="28" cy="14" r="8" fill="#FFF9E8" stroke="#D1BA85" strokeWidth="1.2" />
          <circle cx="37" cy="19" r="7" fill="#FFF6DC" stroke="#D1BA85" strokeWidth="1.2" />
          <path d="M10 24 L44 24 L38 58 L16 58 Z" fill="#FFFDF8" stroke={color} strokeWidth="1.8" />
          <path d="M17 24 L20 58" stroke={color} strokeWidth="4" />
          <path d="M27 24 L27 58" stroke={color} strokeWidth="4" />
          <path d="M37 24 L34 58" stroke={color} strokeWidth="4" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 54 48" className="w-10 h-9">
          <path
            d="M27 42 C10 30 6 19 12 11 C17 5 24 8 27 14 C30 8 37 5 42 11 C48 19 44 30 27 42 Z"
            fill={color}
          />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 54 54" className="w-11 h-11">
          <path
            d="M35 8 A19 19 0 1 0 46 37 A14 14 0 1 1 35 8 Z"
            fill="#F4DC9A"
            stroke={color}
            strokeWidth="1.6"
          />
          <circle cx="39" cy="18" r="2.2" fill={color} />
        </svg>
      );
    case 'film-reel':
      return (
        <svg viewBox="0 0 56 56" className="w-11 h-11">
          <circle cx="28" cy="28" r="22" fill="#EFE7DA" stroke={color} strokeWidth="2.2" />
          <circle cx="28" cy="14" r="4.5" fill={color} />
          <circle cx="28" cy="42" r="4.5" fill={color} />
          <circle cx="14" cy="28" r="4.5" fill={color} />
          <circle cx="42" cy="28" r="4.5" fill={color} />
          <circle cx="28" cy="28" r="4" fill="#FAF5EC" stroke={color} strokeWidth="1.8" />
        </svg>
      );
    case 'daisy':
      return (
        <svg viewBox="0 0 56 56" className="w-11 h-11">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="28"
              cy="14"
              rx="6.5"
              ry="11"
              fill="#FFFDF8"
              stroke={color}
              strokeWidth="1.3"
              transform={`rotate(${deg} 28 28)`}
            />
          ))}
          <circle cx="28" cy="28" r="7" fill="#E8C268" stroke="#A67E32" strokeWidth="1.2" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <path
            d="M24 4 L28 19 L44 24 L28 29 L24 44 L20 29 L4 24 L20 19 Z"
            fill={color}
          />
        </svg>
      );
    case 'ribbon':
      return (
        <svg viewBox="0 0 70 46" className="w-14 h-9">
          <path d="M35 22 Q16 4 10 18 Q8 30 35 22 Z" fill={color} />
          <path d="M35 22 Q54 4 60 18 Q62 30 35 22 Z" fill={color} />
          <path d="M32 23 L22 42 L30 37 L35 25" fill={color} />
          <path d="M38 23 L48 42 L40 37 L35 25" fill={color} />
          <circle cx="35" cy="22" r="5" fill="#FFFDF8" stroke={color} strokeWidth="2" />
        </svg>
      );
    case 'teacup':
      return (
        <svg viewBox="0 0 58 50" className="w-12 h-10">
          <path d="M22 14 Q20 8 23 4" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M32 13 Q30 8 33 4" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M39 22 Q48 22 48 29 Q48 35 39 35" fill="none" stroke={color} strokeWidth="2.4" />
          <path d="M13 19 L41 19 L38 38 Q36 42 32 42 L22 42 Q18 42 16 38 Z" fill="#F5E6E4" stroke={color} strokeWidth="1.8" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9">
          <path
            d="M24 5 L29.8 17.5 L43.5 19.2 L33.4 28.6 L36 42 L24 35.4 L12 42 L14.6 28.6 L4.5 19.2 L18.2 17.5 Z"
            fill={color}
          />
        </svg>
      );
  }
}

export function DoodleArt({kind, color}: {kind: string; color: string}) {
  switch (kind) {
    case 'swirl':
      return (
        <svg viewBox="0 0 80 42" className="w-20 h-10">
          <path
            d="M6 26 C18 8, 34 38, 44 18 C52 2, 66 26, 74 14"
            fill="none"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'underline':
      return (
        <svg viewBox="0 0 110 22" className="w-28 h-6">
          <path
            d="M4 12 Q18 4 32 12 T60 12 T88 12 T106 10"
            fill="none"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'arrow':
      return (
        <svg viewBox="0 0 76 48" className="w-18 h-12">
          <path
            d="M8 38 Q30 4 64 20"
            fill="none"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M54 11 L65 20 L53 27"
            fill="none"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'burst':
      return (
        <svg viewBox="0 0 60 60" className="w-14 h-14">
          <line x1="30" y1="6" x2="30" y2="18" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="12" y1="14" x2="20" y2="22" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="48" y1="14" x2="40" y2="22" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="8" y1="32" x2="18" y2="32" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="42" y1="32" x2="52" y2="32" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'hearts':
      return (
        <svg viewBox="0 0 72 34" className="w-18 h-9">
          <path d="M16 26 C8 20 7 14 10 10 C13 7 16 9 16 12 C16 9 19 7 22 10 C25 14 24 20 16 26 Z" fill="none" stroke={color} strokeWidth="1.9" />
          <path d="M38 22 C31 17 30 12 33 9 C35 6 38 8 38 11 C38 8 41 6 43 9 C46 12 45 17 38 22 Z" fill="none" stroke={color} strokeWidth="1.8" />
          <path d="M56 17 C51 13 50 9 52 7 C54 5 56 6 56 8 C56 6 58 5 60 7 C62 9 61 13 56 17 Z" fill="none" stroke={color} strokeWidth="1.6" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 80" className="w-9 h-20">
          <path
            d="M24 6 Q10 10 16 32 Q20 40 8 40 Q20 40 16 48 Q10 70 24 74"
            fill="none"
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
