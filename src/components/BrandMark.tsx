/**
 * Renders the brand name with a true superscript 3 in all contexts.
 */
export function A3Text({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
      <span>A</span>
      <sup
        className="relative -top-[0.42em] text-[0.62em] leading-none ml-[0.04em] font-semibold"
        style={{ WebkitTextFillColor: 'currentColor' }}
      >
        3
      </sup>
    </span>
  );
}

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'hero' | 'custom';
  className?: string;
}

const TRANSPARENT_LOGO_PATH = '/assets/aistudio/a3_logo_transparent.png';

/**
 * Displays the official uploaded A³ Cube Technologies logo without distortion or cropping.
 */
export function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  const sizeClass =
    size === 'custom'
      ? ''
      : size === 'sm'
        ? 'h-11 w-auto'
        : size === 'hero'
          ? 'w-52 sm:w-64 lg:w-72 h-auto'
          : 'h-12 w-auto';

  return (
    <img
      src={TRANSPARENT_LOGO_PATH}
      alt="A³ Cube Technologies official logo"
      decoding="async"
      referrerPolicy="no-referrer"
      className={`${sizeClass} object-contain select-none ${className}`}
      draggable={false}
    />
  );
}
