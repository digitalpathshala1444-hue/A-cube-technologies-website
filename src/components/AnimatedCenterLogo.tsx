interface AnimatedCenterLogoProps {
  /** Unique mask ID so multiple instances never collide */
  maskId: string;
  className?: string;
}

const TRANSPARENT_LOGO_PATH = '/assets/aistudio/a3_logo_transparent.png';

/**
 * Displays the EXACT original A + Orbit transparent PNG logo inside the wheel center hub.
 * Automatically holds normally for 60 seconds, then executes a smooth 10-second
 * stroke-by-stroke erase-and-redraw sequence using an SVG mask (70s infinite cycle).
 * Zero pixels of the original logo are altered, redrawn, or replaced.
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
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="-80"
          y="-80"
          width="778"
          height="722"
        >
          {/* Stroke 1: Left diagonal leg of A (bottom-left up to apex) */}
          <path
            d="M 86 472 Q 175 255 308 26"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="196"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="1"
            strokeDasharray="1"
            className="a3-mask-stroke-left"
          />
          {/* Stroke 2: Right diagonal leg of A (apex down to bottom-right) */}
          <path
            d="M 308 26 Q 425 235 582 540"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="200"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="1"
            strokeDasharray="1"
            className="a3-mask-stroke-right"
          />
          {/* Stroke 3: Sweeping Orbit ribbon (bottom-left arc around right loop & across) */}
          <path
            d="M 4 562 C 88 424 214 388 368 350 C 512 314 584 248 570 178 C 556 122 465 108 386 130 C 296 156 208 244 210 352 C 212 444 318 498 472 522"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="182"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="1"
            strokeDasharray="1"
            className="a3-mask-stroke-orbit"
          />
        </mask>
      </defs>

      <image
        href={TRANSPARENT_LOGO_PATH}
        x="0"
        y="0"
        width="618"
        height="562"
        preserveAspectRatio="xMidYMid meet"
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}
