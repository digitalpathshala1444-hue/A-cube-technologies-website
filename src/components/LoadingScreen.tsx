import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { A3Text } from './BrandMark';

const TRANSPARENT_LOGO_PATH = '/assets/aistudio/a3_logo_transparent.png';

type IntroPhase = 'a-reveal' | 'v-reveal' | 'brand-reveal' | 'done';

/**
 * Original premium cinematic opening sequence inspired by theatrical brand intros.
 * Timeline (~4.1s total, plays once per fresh visit/refresh, never on internal route changes):
 *   0.0s – 1.25s : Exact original A + Orbit logo emerges on pure black with subtle luminous depth
 *   1.25s – 2.25s: Dramatic sculpted V reveal bridges cleanly between A and full brand
 *   2.25s – 3.55s: Complete A³ Cube Technologies logo & wordmark reveal with soft light glint
 *   3.55s – 4.15s: Smooth fade directly into the live homepage (zero reload, never blocks)
 */
export function LoadingScreen() {
  const [shouldShow] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  });

  const [phase, setPhase] = useState<IntroPhase>(shouldShow ? 'a-reveal' : 'done');
  const [dismissed, setDismissed] = useState<boolean>(!shouldShow);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const finishIntro = useCallback(() => {
    clearTimers();
    setPhase('done');
    setDismissed(true);
  }, [clearTimers]);

  useEffect(() => {
    if (!shouldShow) return;

    const t1 = window.setTimeout(() => setPhase('v-reveal'), 1200);
    const t2 = window.setTimeout(() => setPhase('brand-reveal'), 2250);
    const t3 = window.setTimeout(() => finishIntro(), 3700);
    // Hard safety guard so the intro can never remain stuck on a black screen
    const safety = window.setTimeout(() => finishIntro(), 4800);

    timersRef.current = [t1, t2, t3, safety];
    return clearTimers;
  }, [shouldShow, clearTimers, finishIntro]);

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          key="a3-cinematic-intro"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.025,
            transition: { duration: 0.56, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden bg-[#050608] text-white select-none"
          aria-live="polite"
          aria-label="A³ Cube Technologies intro animation"
          data-cinematic-intro="true"
          data-intro-phase={phase}
        >
          {/* Soft atmospheric studio glow drifting behind the central emblem */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={
              phase === 'a-reveal'
                ? { opacity: 0.55, scale: 1 }
                : phase === 'v-reveal'
                  ? { opacity: 0.72, scale: 1.15 }
                  : { opacity: 0.48, scale: 1.28 }
            }
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute h-[420px] w-[420px] sm:h-[560px] sm:w-[560px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(226, 232, 240, 0.16) 0%, rgba(143, 106, 59, 0.08) 38%, rgba(5, 6, 8, 0) 72%)',
            }}
          />

          {/* Subtle horizontal cinema light line */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={
              phase === 'brand-reveal'
                ? { scaleX: 1, opacity: [0, 0.7, 0.25] }
                : phase === 'v-reveal'
                  ? { scaleX: 0.4, opacity: 0.28 }
                  : { scaleX: 0.12, opacity: 0.18 }
            }
            transition={{ duration: 0.75, ease: [0.19, 1, 0.22, 1] }}
            className="pointer-events-none absolute h-px w-[min(78vw,560px)]"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.68) 50%, rgba(255,255,255,0) 100%)',
              transformOrigin: 'center',
            }}
          />

          {/* Phase Stage */}
          <div className="relative z-10 flex flex-col items-center justify-center px-6">
            <AnimatePresence mode="wait">
              {phase === 'a-reveal' && (
                <motion.div
                  key="stage-a"
                  initial={{ opacity: 0, scale: 0.82 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{
                    opacity: 0,
                    scale: 1.16,
                    transition: { duration: 0.28, ease: [0.4, 0, 1, 1] },
                  }}
                  transition={{ duration: 0.78, ease: [0.19, 1, 0.22, 1] }}
                  className="relative flex items-center justify-center"
                >
                  <img
                    src={TRANSPARENT_LOGO_PATH}
                    alt="A³ Cube Technologies original A emblem"
                    decoding="sync"
                    draggable={false}
                    className="h-32 w-auto sm:h-44 object-contain"
                    style={{
                      filter: 'brightness(0) invert(1)',
                    }}
                  />
                </motion.div>
              )}

              {phase === 'v-reveal' && (
                <motion.div
                  key="stage-v"
                  initial={{ opacity: 0, scale: 1.38, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    scale: 0.9,
                    transition: { duration: 0.26, ease: [0.4, 0, 1, 1] },
                  }}
                  transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
                  className="relative flex flex-col items-center justify-center"
                >
                  <span
                    className="font-display text-[7.5rem] sm:text-[10.5rem] font-normal leading-none tracking-[-0.04em] text-white"
                    style={{
                      textShadow:
                        '0 0 42px rgba(255,255,255,0.34), 0 0 12px rgba(255,255,255,0.22)',
                    }}
                  >
                    V
                  </span>
                </motion.div>
              )}

              {phase === 'brand-reveal' && (
                <motion.div
                  key="stage-brand"
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.68, ease: [0.19, 1, 0.22, 1] }}
                  className="relative flex flex-col items-center gap-5 text-center"
                >
                  <div className="relative flex items-center justify-center">
                    <motion.img
                      src={TRANSPARENT_LOGO_PATH}
                      alt="A³ Cube Technologies official logo"
                      decoding="sync"
                      draggable={false}
                      initial={{ opacity: 0.7, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
                      className="h-24 w-auto sm:h-32 object-contain"
                      style={{
                        filter: 'brightness(0) invert(1)',
                      }}
                    />
                  </div>

                  <div className="space-y-2.5 overflow-hidden">
                    <motion.h1
                      initial={{ opacity: 0, y: 16, letterSpacing: '0.18em' }}
                      animate={{ opacity: 1, y: 0, letterSpacing: '0.08em' }}
                      transition={{ duration: 0.72, delay: 0.08, ease: [0.19, 1, 0.22, 1] }}
                      className="relative font-display text-2xl sm:text-4xl font-normal text-white"
                      style={{
                        textShadow: '0 2px 24px rgba(255,255,255,0.18)',
                      }}
                    >
                      <A3Text /> Cube Technologies
                    </motion.h1>

                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.72 }}
                      transition={{ duration: 0.55, delay: 0.26 }}
                      className="font-sans text-[10.5px] sm:text-xs font-medium uppercase tracking-[0.32em] text-white/75"
                    >
                      Engineering the Digital Future
                    </motion.p>
                  </div>

                  {/* Subtle specular sheen sweep */}
                  <motion.div
                    aria-hidden="true"
                    initial={{ x: '-140%', opacity: 0 }}
                    animate={{ x: '140%', opacity: [0, 0.55, 0] }}
                    transition={{ duration: 1.05, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-y-0 w-24 -skew-x-12"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)',
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Discreet skip button so visitors can jump immediately to the wheel */}
          <button
            type="button"
            onClick={finishIntro}
            className="absolute bottom-7 right-7 z-20 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-white/65 transition-colors hover:border-white/50 hover:text-white cursor-pointer"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
