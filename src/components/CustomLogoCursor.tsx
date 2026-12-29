import { useEffect, useRef, useState } from 'react';

const CURSOR_LOGO_PATH = '/assets/aistudio/a3_logo_transparent.png';
const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input[type="submit"], input[type="button"], input[type="checkbox"], input[type="radio"], select, summary, label[for]';
const TEXT_INPUT_SELECTOR =
  'input[type="text"], input[type="email"], input[type="tel"], input[type="search"], input[type="url"], input[type="password"], input[type="number"], textarea, [contenteditable="true"]';

/**
 * Exact original A + Orbit logo custom mouse cursor for fine-pointer desktop devices.
 * Uses the transparent PNG extracted pixel-for-pixel from the uploaded logo asset
 * at 24px width, preserving original proportions and charcoal color (#262C35).
 */
export function CustomLogoCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isOverTextInput, setIsOverTextInput] = useState(false);

  const cursorRef = useRef<HTMLDivElement>(null);
  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });
  const rafRef = useRef<number | null>(null);
  const hasMovedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncPointerMode = () => {
      const finePointer = mq.matches;
      setEnabled(finePointer);
      document.documentElement.classList.toggle('has-custom-cursor', finePointer);
    };

    syncPointerMode();
    mq.addEventListener('change', syncPointerMode);

    return () => {
      mq.removeEventListener('change', syncPointerMode);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const applyTransform = (x: number, y: number) => {
      const el = cursorRef.current;
      if (!el) return;
      // Align the exact top apex of the A (50% X, ~1px from top) to the real pointer point
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -2%)`;
    };

    const tick = () => {
      const dx = targetPos.current.x - currentPos.current.x;
      const dy = targetPos.current.y - currentPos.current.y;

      if (prefersReduced || (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15)) {
        currentPos.current.x = targetPos.current.x;
        currentPos.current.y = targetPos.current.y;
        applyTransform(currentPos.current.x, currentPos.current.y);
        rafRef.current = null;
        return;
      }

      const ease = 0.44;
      currentPos.current.x += dx * ease;
      currentPos.current.y += dy * ease;
      applyTransform(currentPos.current.x, currentPos.current.y);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const updateTargetState = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      if (!el) {
        setIsHoveringInteractive(false);
        setIsOverTextInput(false);
        return;
      }
      setIsOverTextInput(Boolean(el.closest(TEXT_INPUT_SELECTOR)));
      setIsHoveringInteractive(Boolean(el.closest(INTERACTIVE_SELECTOR)));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;

      if (!hasMovedRef.current) {
        hasMovedRef.current = true;
        currentPos.current.x = e.clientX;
        currentPos.current.y = e.clientY;
        applyTransform(e.clientX, e.clientY);
        setVisible(true);
      } else {
        setVisible(true);
      }

      updateTargetState(e.target);
      startLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      setIsPressed(true);
    };

    const onPointerUp = () => {
      setIsPressed(false);
    };

    const onMouseLeave = () => {
      setVisible(false);
      setIsPressed(false);
    };

    const onMouseEnter = () => {
      if (hasMovedRef.current) setVisible(true);
    };

    const onWindowBlur = () => {
      setVisible(false);
      setIsPressed(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    document.documentElement.addEventListener('mouseenter', onMouseEnter);
    window.addEventListener('blur', onWindowBlur);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      document.documentElement.removeEventListener('mouseenter', onMouseEnter);
      window.removeEventListener('blur', onWindowBlur);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  const scale = isPressed ? 0.88 : isHoveringInteractive ? 1.1 : 1;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-custom-cursor
      data-cursor-state={
        isPressed ? 'pressed' : isHoveringInteractive ? 'hover' : 'default'
      }
      className="pointer-events-none fixed left-0 top-0 z-[9999] will-change-transform"
      style={{
        opacity: visible && !isOverTextInput ? 1 : 0,
        transition: 'opacity 140ms ease',
        transform: 'translate3d(-100px, -100px, 0) translate(-50%, -2%)',
      }}
    >
      <img
        src={CURSOR_LOGO_PATH}
        alt=""
        draggable={false}
        className="block w-[23px] h-auto select-none"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: '50% 4%',
          transition: 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
          // Hairline neutral micro-rim keeps original #262C35 charcoal visible on dark photos without changing its color
          filter:
            'drop-shadow(0 0 0.85px rgba(255, 255, 255, 0.9)) drop-shadow(0 1px 1.5px rgba(15, 20, 18, 0.22))',
        }}
      />
    </div>
  );
}
