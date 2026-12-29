import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { FullscreenServiceWheel } from '../components/FullscreenServiceWheel';
import { MobileHalfWheel } from '../components/MobileHalfWheel';

const MOBILE_QUERY = '(max-width: 767px)';

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(MOBILE_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

/**
 * Responsive homepage switch:
 * - Mobile (< 768px): dedicated rising half service wheel anchored at the bottom edge.
 * - Desktop & Laptop (>= 768px): exact full-viewport 6-section interactive circular wheel.
 */
export function HomePage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const isMobile = useIsMobileViewport();
  const initialSelectedSlug = searchParams.get('selected');
  const returningFromService = Boolean(
    (location.state as { returningFromService?: boolean } | null)?.returningFromService
  );

  if (isMobile) {
    return (
      <MobileHalfWheel
        initialSlug={initialSelectedSlug}
        returningFromService={returningFromService}
      />
    );
  }

  return (
    <FullscreenServiceWheel
      initialSlug={initialSelectedSlug}
      returningFromService={returningFromService}
    />
  );
}
