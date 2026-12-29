import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { A3Text, BrandLogo } from './BrandMark';

/**
 * Lightweight, non-blocking brand intro that clears quickly so visitors can see
 * and interact with the full-screen service wheel almost immediately.
 */
export function LoadingScreen() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !window.sessionStorage.getItem('a3_intro_seen_v3');
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      setVisible(false);
      try {
        window.sessionStorage.setItem('a3_intro_seen_v3', '1');
      } catch {
        // ignore storage restrictions
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
          }}
          className="pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FFFFFF]"
          aria-live="polite"
          aria-label="Loading A³ Cube Technologies"
        >
          <motion.div
            initial={{ opacity: 0.85, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-4"
          >
            <BrandLogo size="md" className="h-20 w-auto" />
            <p className="font-display text-base font-medium tracking-tight text-[#1B201E]">
              <A3Text /> Cube Technologies
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
