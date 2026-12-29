import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  WHEEL_SERVICES,
  type WheelServiceItem,
} from '../data/wheelServices';
import {
  computeArcSegmentPath,
  computePointerAngleDeg,
  computeSegmentFocusRotation,
  computeSnappedWheelRotation,
  getNearestSegmentIndex,
  getSegmentBaseAngleDeg,
  polarToCartesian,
  shortestAngleDeltaDeg,
} from '../utils/wheelMath';
import { BrandLogo } from './BrandMark';
import { ServiceShowcaseVisual } from './ServiceShowcaseVisual';
import { ServiceWheelIcon } from './ServiceWheelIcon';

interface ServiceWheel3DProps {
  mode?: 'full' | 'preview';
  selectedServiceId?: string | null;
  onOpenService: (service: WheelServiceItem) => void;
  onFocusChange?: (service: WheelServiceItem) => void;
}

const TOTAL = WHEEL_SERVICES.length;
const SEGMENT_SPAN = 360 / TOTAL;
const SVG_SIZE = 600;
const CENTER = SVG_SIZE / 2;
const INNER_R = 132;
const OUTER_R = 264;
const GAP_DEG = 1.6;

// Mobile dedicated bottom-arc dial geometry (large thumb targets, never shrunken desktop pie!)
const ARC_VISIBLE_OFFSETS = [-2, -1, 0, 1, 2];

/**
 * Driscoll's Berry Dial–inspired rotating storytelling instrument for A³ Cube Technologies.
 * - Full-bleed atmospheric backdrop & giant kinetic watermark word transform per active service.
 * - Desktop: massive circular chrome & obsidian-glass dial with snap-to-detent drag physics,
 *   central reactive A³ logo gyroscope core, and choreographed editorial storytelling readout.
 * - Mobile/Tablet: purpose-built touch-friendly curved arc rotary dial with large 56px targets
 *   and swipe navigation (never a cramped shrunken desktop wheel).
 */
export function ServiceWheel3D({
  mode = 'full',
  selectedServiceId,
  onOpenService,
  onFocusChange,
}: ServiceWheel3DProps) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const mobileArcRef = useRef<HTMLDivElement>(null);
  const rotatingRingRef = useRef<SVGGElement>(null);
  const counterIconRefs = useRef<(SVGGElement | null)[]>([]);
  const counterBadgeRefs = useRef<(SVGGElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const initialRotation = useMemo(() => {
    if (selectedServiceId) {
      const idx = WHEEL_SERVICES.findIndex((s) => s.id === selectedServiceId);
      if (idx >= 0) return computeSegmentFocusRotation(idx, TOTAL);
    }
    return 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rotationRef = useRef<number>(initialRotation);
  const [focusedIndex, setFocusedIndex] = useState<number>(() =>
    getNearestSegmentIndex(initialRotation, TOTAL)
  );
  const focusedIndexRef = useRef<number>(focusedIndex);

  const targetRotationRef = useRef<number | null>(null);
  const draggingRef = useRef<{
    active: boolean;
    moved: boolean;
    startAngle: number;
    startRotation: number;
    startX: number;
    startY: number;
  }>({
    active: false,
    moved: false,
    startAngle: 0,
    startRotation: 0,
    startX: 0,
    startY: 0,
  });

  const mobileSwipeRef = useRef<{ startX: number; active: boolean }>({
    startX: 0,
    active: false,
  });

  const [paused, setPaused] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [corePulse, setCorePulse] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const focusedService = WHEEL_SERVICES[focusedIndex];
  const activeService = useMemo(() => {
    if (hoveredId) {
      return WHEEL_SERVICES.find((s) => s.id === hoveredId) || focusedService;
    }
    return focusedService;
  }, [hoveredId, focusedService]);

  useEffect(() => {
    onFocusChange?.(focusedService);
  }, [focusedService, onFocusChange]);

  const segments = useMemo(() => {
    return WHEEL_SERVICES.map((service, index) => {
      const centerAngle = getSegmentBaseAngleDeg(index, TOTAL);
      const startAngle = centerAngle - SEGMENT_SPAN / 2 + GAP_DEG / 2;
      const endAngle = centerAngle + SEGMENT_SPAN / 2 - GAP_DEG / 2;
      const path = computeArcSegmentPath(
        CENTER,
        CENTER,
        INNER_R,
        OUTER_R,
        startAngle,
        endAngle
      );
      const iconPos = polarToCartesian(CENTER, CENTER, 210, centerAngle);
      const badgePos = polarToCartesian(CENTER, CENTER, 162, centerAngle);
      const dotPos = polarToCartesian(CENTER, CENTER, OUTER_R + 13, centerAngle);
      const outerTickPos = polarToCartesian(CENTER, CENTER, OUTER_R + 28, centerAngle);
      return {
        service,
        index,
        centerAngle,
        path,
        iconPos,
        badgePos,
        dotPos,
        outerTickPos,
      };
    });
  }, []);

  const dialTicks = useMemo(() => {
    return Array.from({ length: 72 }, (_, i) => {
      const angle = i * 5 - 90;
      const major = i % 6 === 0;
      const p1 = polarToCartesian(CENTER, CENTER, major ? 276 : 280, angle);
      const p2 = polarToCartesian(CENTER, CENTER, 292, angle);
      return { key: i, p1, p2, major };
    });
  }, []);

  // Mutate SVG group transform directly (zero React re-renders per frame!)
  const applyRotationToDom = useCallback(
    (deg: number) => {
      rotationRef.current = deg;
      if (rotatingRingRef.current) {
        rotatingRingRef.current.setAttribute(
          'transform',
          `rotate(${deg} ${CENTER} ${CENTER})`
        );
      }
      for (let i = 0; i < segments.length; i += 1) {
        const seg = segments[i];
        const iconEl = counterIconRefs.current[i];
        if (iconEl) {
          iconEl.setAttribute(
            'transform',
            `translate(${seg.iconPos.x}, ${seg.iconPos.y}) rotate(${-deg})`
          );
        }
        const badgeEl = counterBadgeRefs.current[i];
        if (badgeEl) {
          badgeEl.setAttribute(
            'transform',
            `translate(${seg.badgePos.x}, ${seg.badgePos.y}) rotate(${-deg})`
          );
        }
      }
      const nextIdx = getNearestSegmentIndex(deg, TOTAL);
      if (nextIdx !== focusedIndexRef.current) {
        focusedIndexRef.current = nextIdx;
        setFocusedIndex(nextIdx);
      }
    },
    [segments]
  );

  // Sync initial DOM rotation once mounted
  useEffect(() => {
    applyRotationToDom(rotationRef.current);
  }, [applyRotationToDom]);

  // Animation loop: ambient slow drift or crisp easing to target detent
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = (now: number) => {
      const dt = lastTimeRef.current
        ? Math.min(0.05, (now - lastTimeRef.current) / 1000)
        : 0.016;
      lastTimeRef.current = now;

      if (!draggingRef.current.active) {
        if (targetRotationRef.current !== null) {
          const diff = targetRotationRef.current - rotationRef.current;
          if (Math.abs(diff) < 0.12) {
            const finalAngle = targetRotationRef.current;
            targetRotationRef.current = null;
            applyRotationToDom(finalAngle);
          } else {
            const next = rotationRef.current + diff * Math.min(1, dt * 8.5);
            applyRotationToDom(next);
          }
        } else if (!paused && !hoveredId && !reduced) {
          applyRotationToDom(rotationRef.current + dt * 4.4);
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [paused, hoveredId, applyRotationToDom]);

  const rotateToIndex = useCallback(
    (index: number, openAfter = false) => {
      const desiredNormalized = computeSegmentFocusRotation(index, TOTAL);
      const delta = shortestAngleDeltaDeg(rotationRef.current, desiredNormalized);
      targetRotationRef.current = rotationRef.current + delta;

      setCorePulse(true);
      window.setTimeout(() => setCorePulse(false), 480);

      if (openAfter) {
        const targetService = WHEEL_SERVICES[index];
        window.setTimeout(() => {
          onOpenService(targetService);
        }, 280);
      }
    },
    [onOpenService]
  );

  useEffect(() => {
    if (!selectedServiceId) return;
    const idx = WHEEL_SERVICES.findIndex((s) => s.id === selectedServiceId);
    if (idx >= 0) rotateToIndex(idx, false);
  }, [selectedServiceId, rotateToIndex]);

  const stepWheel = useCallback(
    (dir: -1 | 1) => {
      const nextIdx = (focusedIndex + dir + TOTAL) % TOTAL;
      rotateToIndex(nextIdx, false);
    },
    [focusedIndex, rotateToIndex]
  );

  // Desktop pointer drag-to-rotate with snap-to-detent physics on release
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = wheelRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    targetRotationRef.current = null;
    draggingRef.current = {
      active: true,
      moved: false,
      startAngle: computePointerAngleDeg(e.clientX, e.clientY, cx, cy),
      startRotation: rotationRef.current,
      startX: e.clientX,
      startY: e.clientY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = wheelRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (draggingRef.current.active) {
      const dist = Math.hypot(
        e.clientX - draggingRef.current.startX,
        e.clientY - draggingRef.current.startY
      );
      if (dist > 6 && !draggingRef.current.moved) {
        draggingRef.current.moved = true;
        setIsDragging(true);
      }
      if (draggingRef.current.moved) {
        const curAngle = computePointerAngleDeg(e.clientX, e.clientY, cx, cy);
        const delta = curAngle - draggingRef.current.startAngle;
        applyRotationToDom(draggingRef.current.startRotation + delta);
      }
    } else if (e.pointerType === 'mouse') {
      const nx = (e.clientX - cx) / (rect.width / 2);
      const ny = (e.clientY - cy) / (rect.height / 2);
      setTilt({
        rx: Math.max(-8, Math.min(8, -ny * 7)),
        ry: Math.max(-8, Math.min(8, nx * 7)),
      });
    }
  };

  const handlePointerUp = () => {
    const wasMoved = draggingRef.current.moved;
    draggingRef.current.active = false;
    if (wasMoved) {
      // Snap cleanly to the nearest segment detent like a precision Berry Dial!
      targetRotationRef.current = computeSnappedWheelRotation(
        rotationRef.current,
        TOTAL
      );
    }
    window.setTimeout(() => {
      draggingRef.current.moved = false;
      setIsDragging(false);
    }, 40);
  };

  const handlePointerLeave = () => {
    handlePointerUp();
    setHoveredId(null);
    setTilt({ rx: 0, ry: 0 });
  };

  const handleSegmentClick = (index: number) => {
    if (draggingRef.current.moved) return;
    rotateToIndex(index, true);
  };

  // Dedicated mobile swipe handlers on the curved arc dial
  const handleMobileTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    mobileSwipeRef.current = { startX: e.touches[0].clientX, active: true };
  };

  const handleMobileTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!mobileSwipeRef.current.active) return;
    const dx = e.changedTouches[0].clientX - mobileSwipeRef.current.startX;
    mobileSwipeRef.current.active = false;
    if (Math.abs(dx) > 36) {
      stepWheel(dx < 0 ? 1 : -1);
    }
  };

  const isPreview = mode === 'preview';
  const activeGlow = activeService.glowHex;

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-white/10 ${
        isPreview ? 'p-5 sm:p-7 lg:p-8' : 'p-5 sm:p-8 lg:p-9'
      }`}
    >
      {/* Dynamic Berry-Dial–style atmospheric backdrop that morphs with every service */}
      <motion.div
        key={`atm-${activeService.id}`}
        initial={{ opacity: 0.45 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: activeService.ambientRadial }}
      />

      {/* Massive kinetic watermark typography drifting softly behind the stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[40%] -translate-y-1/2 flex items-center justify-center overflow-hidden"
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={`wm-${activeService.id}`}
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 0.075, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -40, scale: 1.04 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="font-display font-bold uppercase tracking-[0.14em] text-white whitespace-nowrap select-none text-[16vw] lg:text-[10.5rem] leading-none"
          >
            {activeService.watermarkWord}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* ================================================================= */}
      {/* DESKTOP EXPERIENCE — Huge Interactive Circular Berry-Dial Wheel   */}
      {/* ================================================================= */}
      <div className="relative z-10 hidden lg:grid lg:grid-cols-12 items-center gap-10">
        {/* Massive Circular Instrument */}
        <div className="lg:col-span-7 flex flex-col items-center gap-3.5">
          <div
            ref={wheelRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={handlePointerLeave}
            style={{ perspective: '1200px' }}
            className={`relative w-full ${
              isPreview ? 'max-w-[440px]' : 'max-w-[500px] xl:max-w-[520px]'
            } aspect-square select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            aria-label="Interactive 3D Service Wheel — drag to rotate or click any segment to open"
          >
            {/* Focus Aperture Pointer at 12 o'clock */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 -top-2 z-30 -translate-x-1/2 flex flex-col items-center"
            >
              <span
                className="h-2.5 w-2.5 rounded-full transition-colors duration-300"
                style={{
                  backgroundColor: activeGlow,
                  boxShadow: `0 0 16px ${activeGlow}`,
                }}
              />
              <span
                className="h-4 w-[2px] transition-colors duration-300"
                style={{ backgroundColor: activeGlow }}
              />
            </div>

            <motion.div
              animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
              transition={{ type: 'spring', stiffness: 150, damping: 20 }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative h-full w-full"
            >
              <svg
                viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
                className="h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="dialChromeRing" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.72" />
                    <stop offset="35%" stopColor="#334155" stopOpacity="0.92" />
                    <stop offset="70%" stopColor={activeGlow} stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#A855F7" stopOpacity="0.62" />
                  </linearGradient>
                  <radialGradient id="dialGlassBody" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#0C1426" stopOpacity="0.88" />
                    <stop offset="75%" stopColor="#050914" stopOpacity="0.96" />
                    <stop offset="100%" stopColor="#020409" stopOpacity="0.99" />
                  </radialGradient>
                </defs>

                {/* Machined chrome outer ring + precision ticks */}
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r="294"
                  fill="none"
                  stroke="url(#dialChromeRing)"
                  strokeWidth="2"
                />
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r="273"
                  fill="url(#dialGlassBody)"
                  stroke="rgba(226,232,240,0.2)"
                  strokeWidth="1.2"
                />
                {dialTicks.map((t) => (
                  <line
                    key={t.key}
                    x1={t.p1.x}
                    y1={t.p1.y}
                    x2={t.p2.x}
                    y2={t.p2.y}
                    stroke={
                      t.major ? 'rgba(241,245,249,0.55)' : 'rgba(148,163,184,0.22)'
                    }
                    strokeWidth={t.major ? 1.6 : 1}
                  />
                ))}

                {/* Rotating 12-segment blade ring (mutated via ref for zero-re-render 60fps) */}
                <g
                  ref={rotatingRingRef}
                  transform={`rotate(${rotationRef.current} ${CENTER} ${CENTER})`}
                >
                  {segments.map((seg) => {
                    const isHovered = hoveredId === seg.service.id;
                    const isFocused = focusedIndex === seg.index;
                    const isActive = isHovered || (!hoveredId && isFocused);
                    const strokeCol = seg.service.glowHex;
                    const scaleFactor = isHovered ? 1.035 : isActive ? 1.02 : 1;

                    return (
                      <g
                        key={seg.service.id}
                        onMouseEnter={() => setHoveredId(seg.service.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onClick={() => handleSegmentClick(seg.index)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSegmentClick(seg.index);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        aria-label={`${seg.service.index}. ${seg.service.title} — Click to open service experience`}
                        className="cursor-pointer focus:outline-none"
                        style={{
                          transform: `scale(${scaleFactor})`,
                          transformOrigin: `${CENTER}px ${CENTER}px`,
                          transition:
                            'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                      >
                        <path
                          d={seg.path}
                          fill={
                            isActive
                              ? `${strokeCol}2E`
                              : 'rgba(10, 16, 30, 0.86)'
                          }
                          stroke={
                            isActive ? strokeCol : 'rgba(148,163,184,0.22)'
                          }
                          strokeWidth={isActive ? 2.2 : 1.1}
                          style={{
                            transition: 'fill 240ms ease, stroke 240ms ease',
                          }}
                        />

                        {/* Active node marker */}
                        <circle
                          cx={seg.dotPos.x}
                          cy={seg.dotPos.y}
                          r={isActive ? 3.8 : 1.8}
                          fill={isActive ? strokeCol : 'rgba(148,163,184,0.35)'}
                        />

                        {/* Counter-rotated upright icon */}
                        <g
                          ref={(el) => {
                            counterIconRefs.current[seg.index] = el;
                          }}
                          transform={`translate(${seg.iconPos.x}, ${seg.iconPos.y}) rotate(${-rotationRef.current})`}
                        >
                          <foreignObject
                            x="-18"
                            y="-18"
                            width="36"
                            height="36"
                            className="pointer-events-none overflow-visible"
                          >
                            <div
                              className="flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200"
                              style={{
                                borderColor: isActive
                                  ? `${strokeCol}AA`
                                  : 'rgba(255,255,255,0.12)',
                                backgroundColor: isActive
                                  ? 'rgba(5,10,22,0.92)'
                                  : 'rgba(5,9,18,0.68)',
                                color: isActive ? '#FFFFFF' : '#94A3B8',
                                boxShadow: isActive
                                  ? `0 0 18px ${strokeCol}55`
                                  : 'none',
                              }}
                            >
                              <ServiceWheelIcon
                                id={seg.service.id}
                                className="h-4 w-4"
                              />
                            </div>
                          </foreignObject>
                        </g>

                        {/* Counter-rotated index number */}
                        <g
                          ref={(el) => {
                            counterBadgeRefs.current[seg.index] = el;
                          }}
                          transform={`translate(${seg.badgePos.x}, ${seg.badgePos.y}) rotate(${-rotationRef.current})`}
                        >
                          <text
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={isActive ? '#FFFFFF' : '#64748B'}
                            fontSize="11"
                            fontFamily="JetBrains Mono, monospace"
                            fontWeight={isActive ? '600' : '500'}
                          >
                            {seg.service.index}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </g>

                {/* Inner chrome gimbal ring */}
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={INNER_R - 6}
                  fill="none"
                  stroke="url(#dialChromeRing)"
                  strokeWidth="2"
                />
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={INNER_R - 18}
                  fill="#03060D"
                  stroke={`${activeGlow}55`}
                  strokeWidth="1.2"
                />
              </svg>

              {/* Center Reactive A³ Logo Core */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{
                    scale: corePulse ? 1.12 : 1,
                    rotate: corePulse ? 360 : 0,
                  }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="relative flex h-[34%] w-[34%] items-center justify-center rounded-full border border-white/22 bg-[#040812] transition-shadow duration-500"
                  style={{
                    boxShadow: `0 0 60px ${activeGlow}3A, inset 0 0 32px ${activeGlow}18`,
                  }}
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-1.5 rounded-full border border-dashed"
                    style={{ borderColor: `${activeGlow}66` }}
                  />
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-3.5 rounded-full border border-[#A855F7]/35"
                  />
                  <BrandLogo
                    size="md"
                    className="relative z-10 w-[72%] h-auto object-contain"
                  />
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Precision Dial Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => stepWheel(-1)}
              aria-label="Rotate to previous service"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#070C18]/90 text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/60 hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-[#070C18]/90 px-4 text-[11px] font-mono uppercase tracking-[0.2em] text-[#E2E8F0] transition-colors hover:border-[#38BDF8]/60 hover:text-white cursor-pointer"
            >
              {paused ? (
                <Play className="h-3.5 w-3.5 text-[#38BDF8]" />
              ) : (
                <Pause className="h-3.5 w-3.5 text-[#A855F7]" />
              )}
              <span>{paused ? 'Resume' : 'Pause'}</span>
            </button>

            <span className="font-mono text-xs tabular-nums tracking-[0.18em] text-[#CBD5E1] px-2">
              {activeService.index} / {TOTAL}
            </span>

            <button
              type="button"
              onClick={() => stepWheel(1)}
              aria-label="Rotate to next service"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#070C18]/90 text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/60 hover:text-white cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#64748B]">
            Drag to rotate &amp; snap · Hover to preview · Click to enter chapter
          </p>
        </div>

        {/* Choreographed Editorial Storytelling Column (replaces cramped card) */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeService.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl border bg-[#060B18]/90 text-white"
                  style={{ borderColor: `${activeGlow}66`, color: activeGlow }}
                >
                  <ServiceWheelIcon id={activeService.id} className="h-4 w-4" />
                </span>
                <p
                  className="font-mono text-[11px] uppercase tracking-[0.24em]"
                  style={{ color: activeGlow }}
                >
                  {activeService.chapterNote}
                </p>
              </div>

              <h3 className="font-display text-3xl xl:text-[2.75rem] font-semibold tracking-tight leading-[1.05] text-white">
                {activeService.title}
              </h3>

              <p className="text-sm xl:text-base leading-relaxed text-[#CBD5E1]">
                {activeService.tagline}
              </p>

              <ServiceShowcaseVisual id={activeService.id} compact />

              <ul className="space-y-2 pt-0.5">
                {activeService.capabilities.slice(0, 3).map((cap) => (
                  <li
                    key={cap}
                    className="flex items-center gap-3 text-sm text-[#E2E8F0]"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: activeGlow }}
                    />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const idx = WHEEL_SERVICES.findIndex(
                      (s) => s.id === activeService.id
                    );
                    rotateToIndex(idx >= 0 ? idx : focusedIndex, true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_0_28px_rgba(37,99,235,0.32)] transition-opacity hover:opacity-92 cursor-pointer"
                >
                  Enter Experience
                  <ArrowRight className="h-4 w-4" />
                </button>

                {isPreview && (
                  <Link
                    to={`/services?focus=${encodeURIComponent(activeService.id)}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-[#050914]/80 px-5 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#E2E8F0] hover:border-white/40 transition-colors"
                  >
                    Full Dial
                  </Link>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MOBILE / TABLET EXPERIENCE — Dedicated Touch-Friendly Arc Dial    */}
      {/* (NOT a shrunken desktop pie chart!)                               */}
      {/* ================================================================= */}
      <div className="relative z-10 flex flex-col gap-7 lg:hidden">
        {/* Top Active Service Story Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`mob-${activeService.id}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4 text-center pt-2"
          >
            <p
              className="font-mono text-[10px] uppercase tracking-[0.26em]"
              style={{ color: activeGlow }}
            >
              {activeService.chapterNote}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-[1.08]">
              {activeService.title}
            </h3>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-[#CBD5E1]">
              {activeService.tagline}
            </p>
            <div className="pt-1">
              <ServiceShowcaseVisual id={activeService.id} compact />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenService(activeService)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer"
              >
                Enter Experience
                <ArrowRight className="h-4 w-4" />
              </button>
              {isPreview && (
                <Link
                  to={`/services?focus=${encodeURIComponent(activeService.id)}`}
                  className="inline-flex items-center rounded-xl border border-white/18 bg-[#050914]/85 px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#E2E8F0]"
                >
                  Full Dial
                </Link>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Tactile Bottom Semi-Circular Chrome Arc Rotary Dial */}
        <div
          ref={mobileArcRef}
          onTouchStart={handleMobileTouchStart}
          onTouchEnd={handleMobileTouchEnd}
          className="relative mx-auto w-full max-w-[380px] pt-6 pb-2 select-none"
          aria-label="Touch-friendly curved service dial — swipe left or right or tap any icon"
        >
          {/* Curved glowing metallic arc track */}
          <div
            aria-hidden="true"
            className="pointer-events-none mx-auto h-32 w-[94%] rounded-t-full border-t-2 border-x border-white/20 bg-gradient-to-b from-[#0A1326]/90 to-[#03050B]/95 relative overflow-hidden"
            style={{
              boxShadow: `0 -10px 40px ${activeGlow}22`,
            }}
          >
            {/* Central A³ medallion tucked cleanly along bottom edge of arc */}
            <div className="absolute left-1/2 bottom-2 -translate-x-1/2 flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-[#040710]">
              <BrandLogo size="sm" className="w-11 h-auto object-contain" />
            </div>
          </div>

          {/* 5 Large Thumb-Friendly Service Nodes positioned around the curve */}
          <div className="absolute inset-x-0 top-2 flex items-start justify-center">
            {ARC_VISIBLE_OFFSETS.map((offset) => {
              const idx = (focusedIndex + offset + TOTAL) % TOTAL;
              const item = WHEEL_SERVICES[idx];
              const isCenter = offset === 0;
              // Clean parabolic curve matching the chrome arc
              const xPx = offset * 68;
              const yPx = Math.abs(offset) * Math.abs(offset) * 11;
              return (
                <button
                  key={`${offset}-${item.id}`}
                  type="button"
                  onClick={() => {
                    if (isCenter) {
                      onOpenService(item);
                    } else {
                      rotateToIndex(idx, false);
                    }
                  }}
                  aria-label={`${item.index}. ${item.title}`}
                  style={{
                    transform: `translate(${xPx}px, ${yPx}px)`,
                    borderColor: isCenter
                      ? item.glowHex
                      : 'rgba(255,255,255,0.16)',
                    boxShadow: isCenter
                      ? `0 0 24px ${item.glowHex}55`
                      : 'none',
                  }}
                  className={`absolute flex flex-col items-center justify-center rounded-2xl border bg-[#060C1A] transition-all duration-300 cursor-pointer ${
                    isCenter
                      ? 'h-16 w-16 z-20 text-white'
                      : Math.abs(offset) === 1
                        ? 'h-13 w-13 z-10 text-[#CBD5E1] opacity-90'
                        : 'h-11 w-11 z-0 text-[#64748B] opacity-55'
                  }`}
                >
                  <ServiceWheelIcon
                    id={item.id}
                    className={isCenter ? 'h-5 w-5' : 'h-4 w-4'}
                  />
                  <span className="mt-0.5 font-mono text-[9px] leading-none">
                    {item.index}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile Prev / Counter / Next Tap Bar */}
          <div className="mt-4 flex items-center justify-between gap-3 px-2">
            <button
              type="button"
              onClick={() => stepWheel(-1)}
              aria-label="Previous service"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#070C18] text-[#E2E8F0] active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="text-center">
              <p className="font-mono text-xs tabular-nums tracking-[0.2em] text-white">
                {activeService.index} / {TOTAL}
              </p>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#64748B]">
                Swipe or tap dial
              </p>
            </div>
            <button
              type="button"
              onClick={() => stepWheel(1)}
              aria-label="Next service"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#070C18] text-[#E2E8F0] active:scale-95 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
