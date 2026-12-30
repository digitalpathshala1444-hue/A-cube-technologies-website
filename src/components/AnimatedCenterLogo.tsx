interface AnimatedCenterLogoProps {
  /** Unique mask ID prefix so multiple instances never collide */
  maskId: string;
  className?: string;
}

const BASE_LOGO_PATH = '/assets/aistudio/a3_logo_transparent.png';

const LOGO_PARTS = [
  {
    key: 'left',
    href: '/assets/aistudio/a3_logo_part_left.png',
    path: 'M 64 440 L 188 210',
    strokeWidth: 150,
    cls: 'a3-part-stroke-left',
  },
  {
    key: 'arch',
    href: '/assets/aistudio/a3_logo_part_arch.png',
    path: 'M 218 358 C 232 240 264 118 308 16 C 354 118 408 238 446 358',
    strokeWidth: 168,
    cls: 'a3-part-stroke-arch',
  },
  {
    key: 'foot',
    href: '/assets/aistudio/a3_logo_part_foot.png',
    path: 'M 468 340 L 580 554 C 482 548 348 524 268 432',
    strokeWidth: 154,
    cls: 'a3-part-stroke-foot',
  },
  {
    key: 'inner',
    href: '/assets/aistudio/a3_logo_part_inner.png',
    path: 'M 238 286 Q 262 206 328 168',
    strokeWidth: 112,
    cls: 'a3-part-stroke-inner',
  },
  {
    key: 'orbit',
    href: '/assets/aistudio/a3_logo_part_orbit.png',
    path: 'M 8 568 C 80 444 218 408 358 358 C 488 312 566 250 548 186 C 530 124 456 122 384 148',
    strokeWidth: 192,
    cls: 'a3-part-stroke-orbit',
  },
] as const;

/**
 * Displays the EXACT original A + Orbit transparent PNG logo inside the wheel center hub.
 * Holds the untouched original logo for 60 seconds, then executes a clean 10-second
 * stroke-by-stroke erase-and-redraw sequence across 5 isolated pixel-exact RGBA layers
 * (70s infinite cycle). Zero cross-bleed, zero round-cap blob artifacts, zero distortion.
 */
export function AnimatedCenterLogo({
  maskId,
  className = 'w-[62%] h-[62%]',
}: AnimatedCenterLogoProps) {
  return (
    <svg
      viewBox="0 0 618 562"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="A³ Cube Technologies official logo"
      className={`block select-none pointer-events-none overflow-visible ${className}`}
      data-animated-center-logo="true"
      data-logo-cycle-sec="70"
    >
      <defs>
        {LOGO_PARTS.map((part) => (
          <mask
            key={`${maskId}-mask-${part.key}`}
            id={`${maskId}-${part.key}`}
            maskUnits="userSpaceOnUse"
            x="-120"
            y="-120"
            width="858"
            height="802"
          >
            <path
              d={part.path}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={part.strokeWidth}
              strokeLinecap="butt"
              strokeLinejoin="round"
              pathLength="1"
              strokeDasharray="1 1.1"
              className={part.cls}
            />
          </mask>
        ))}
      </defs>

      {/* Isolated exact-pixel layers animated strictly during the 10s erase & redraw window */}
      <g className="a3-logo-parts-layer">
        {LOGO_PARTS.map((part) => (
          <image
            key={`${maskId}-img-${part.key}`}
            href={part.href}
            x="0"
            y="0"
            width="618"
            height="562"
            preserveAspectRatio="xMidYMid meet"
            mask={`url(#${maskId}-${part.key})`}
          />
        ))}
      </g>

      {/* Untouched original logo displayed cleanly for the full 60s resting window */}
      <image
        href={BASE_LOGO_PATH}
        x="0"
        y="0"
        width="618"
        height="562"
        preserveAspectRatio="xMidYMid meet"
        className="a3-logo-base-layer"
      />
    </svg>
  );
}
