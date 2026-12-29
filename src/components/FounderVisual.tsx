import type { FounderItem } from '../data/siteData';

/**
 * Minimal natural-stone geometric monogram plates for founders until official photographs are supplied.
 */
export function FounderVisual({
  variant,
  monogram,
}: {
  variant: FounderItem['variant'];
  monogram: string;
}) {
  const theme =
    variant === 'prism-alpha'
      ? { bg: '#EDF2F4', stroke: '#2F5061', text: '#1B201E' }
      : variant === 'prism-beta'
        ? { bg: '#EEF3F1', stroke: '#3E6259', text: '#1B201E' }
        : { bg: '#F4F0EE', stroke: '#8A5240', text: '#1B201E' };

  return (
    <div
      className="relative h-60 w-full overflow-hidden rounded-xl border border-[#E6E2DA] flex items-center justify-center"
      style={{ backgroundColor: theme.bg }}
    >
      <svg viewBox="0 0 280 220" className="w-full h-full" aria-hidden="true">
        <circle
          cx="140"
          cy="110"
          r="70"
          fill="none"
          stroke={theme.stroke}
          strokeOpacity="0.24"
          strokeWidth="1"
        />
        {variant === 'prism-alpha' && (
          <polygon
            points="140,56 186,82 186,138 140,164 94,138 94,82"
            fill="#FFFFFF"
            fillOpacity="0.72"
            stroke={theme.stroke}
            strokeWidth="1.2"
          />
        )}
        {variant === 'prism-beta' && (
          <rect
            x="96"
            y="66"
            width="88"
            height="88"
            rx="44"
            fill="#FFFFFF"
            fillOpacity="0.72"
            stroke={theme.stroke}
            strokeWidth="1.2"
          />
        )}
        {variant === 'prism-gamma' && (
          <rect
            x="100"
            y="70"
            width="80"
            height="80"
            rx="6"
            transform="rotate(45 140 110)"
            fill="#FFFFFF"
            fillOpacity="0.72"
            stroke={theme.stroke}
            strokeWidth="1.2"
          />
        )}
        <text
          x="140"
          y="118"
          textAnchor="middle"
          fill={theme.text}
          fontSize="24"
          fontFamily="Fraunces, Georgia, serif"
          fontWeight="500"
          letterSpacing="2"
        >
          {monogram}
        </text>
      </svg>
    </div>
  );
}
