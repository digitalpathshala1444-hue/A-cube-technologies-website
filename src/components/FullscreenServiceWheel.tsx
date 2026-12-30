import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Menu, RotateCcw, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  EDITORIAL_SERVICES,
  type EditorialService,
} from '../data/editorialServices';
import { NAV_ROUTES, OFFICIAL_CONTACT } from '../data/siteData';
import {
  buildAnnularWedgePath,
  computeEditorialWheelLayout,
  computeFullCoverageRadius,
  computeVisibleWedgeAnchor,
  polarToPoint,
  type WheelSliceGeometry,
} from '../utils/editorialWheelMath';
import {
  WHEEL_AUTO_PERIOD_SEC,
  clampAngularVelocity,
  computeUprightImageBoxSize,
  counterRotationDeg,
  decayAngularVelocity,
  isDragGesture,
  pointerAngleDeg,
  shortestAngleDeltaDeg,
} from '../utils/wheelDragMath';
import { WhatsAppIcon } from './WhatsAppIcon';

function readCssRotationDeg(el: HTMLElement | null): number {
  if (!el || typeof window === 'undefined') return 0;
  const transform = window.getComputedStyle(el).transform;
  if (!transform || transform === 'none') return 0;
  const match = transform.match(/matrix\(([^)]+)\)/);
  if (!match) return 0;
  const [a, b] = match[1].split(',').map(Number);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return (Math.atan2(b, a) * 180) / Math.PI;
}
import { A3Text, BrandLogo } from './BrandMark';
import { AnimatedCenterLogo } from './AnimatedCenterLogo';

interface FullscreenServiceWheelProps {
  /** Optional initial expanded slug (e.g., deep link) */
  initialSlug?: string | null;
  /** True when returning from a service detail page so wheel glides gracefully back into view */
  returningFromService?: boolean;
}

const COUNT = EDITORIAL_SERVICES.length;
const EXPANDED_SPAN_DEG = 194;
const GAP_DEG = 0.65;
const ROTATION_PERIOD_SEC = WHEEL_AUTO_PERIOD_SEC;

const toTitleCase = (raw: string) =>
  raw
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

/**
 * Full-viewport (100vw × 100dvh) physically engineered 6-section interactive circular wheel.
 * Combines continuous 90s counterclockwise auto-rotation with silky GPU-composited mouse
 * and touch dragging in both directions (zero React setState per frame).
 */
export function FullscreenServiceWheel({
  initialSlug = null,
  returningFromService = false,
}: FullscreenServiceWheelProps) {
  const navigate = useNavigate();
  const stageRef = useRef<HTMLDivElement>(null);
  const dragWrapRef = useRef<HTMLDivElement>(null);
  const rotorRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageDragRefs = useRef<(SVGGElement | null)[]>([]);

  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? Math.max(320, window.innerWidth) : 1440,
    h: typeof window !== 'undefined' ? Math.max(480, window.innerHeight) : 900,
  }));

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewport((prev) =>
          Math.abs(prev.w - rect.width) < 0.5 && Math.abs(prev.h - rect.height) < 0.5
            ? prev
            : { w: rect.width, h: rect.height }
        );
      }
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const initialIdx = useMemo(() => {
    if (!initialSlug) return null;
    const found = EDITORIAL_SERVICES.findIndex((s) => s.slug === initialSlug);
    return found >= 0 ? found : null;
  }, [initialSlug]);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(initialIdx);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isPointerInteracting, setIsPointerInteracting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const pendingFromAngleRef = useRef<number>(0);
  const prevSelectedIndexRef = useRef<number | null>(initialIdx);

  // Live drag offset state (zero rAF when idle — pure CSS compositor runs 90s auto-spin)
  const dragOffsetRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const inertiaRafRef = useRef<number>(0);
  const resumeTimerRef = useRef<number | null>(null);
  const [isAutoPausedForDrag, setIsAutoPausedForDrag] = useState(false);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    lastAngle: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    totalDist: number;
    dragged: boolean;
  }>({
    active: false,
    pointerId: null,
    lastAngle: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    totalDist: 0,
    dragged: false,
  });
  const suppressNextClickRef = useRef<boolean>(false);

  const isMobile = viewport.w < 640;
  const isTablet = viewport.w >= 640 && viewport.w < 1024;

  // Responsive center medallion size & hub vertical anchor
  const baseInnerR = isMobile
    ? Math.max(54, Math.min(72, viewport.w * 0.165))
    : Math.max(76, Math.min(100, Math.min(viewport.w, viewport.h) * 0.106));

  const idleCx = viewport.w / 2;
  const idleCy = viewport.h / 2;
  const expandedCy = isMobile ? viewport.h * 0.72 : viewport.h * 0.75;

  const targetCy = selectedIndex !== null ? expandedCy : idleCy;
  // Full coverage radius past every corner even while spinning 360° or shifted downward in expanded view
  const outerCoverageR = computeFullCoverageRadius(
    viewport.w,
    viewport.h,
    idleCx,
    Math.max(idleCy, expandedCy),
    120
  );
  // Square rotating canvas centered on the hub so CSS rotation pivots around the exact hub center
  const stageSize = Math.ceil(outerCoverageR * 2);
  const localC = stageSize / 2;

  // Circular orbit radius for upright labels so they never clip at top/bottom while rotating 360°
  const minHalf = Math.min(viewport.w, viewport.h) / 2;
  const idleLabelR = baseInnerR + (minHalf - baseInnerR) * (isMobile ? 0.56 : 0.58);

  const [hubY, setHubY] = useState<number>(targetCy);
  const hubYRef = useRef<number>(targetCy);

  const [geometries, setGeometries] = useState<WheelSliceGeometry[]>(() =>
    computeEditorialWheelLayout({
      count: COUNT,
      selectedIndex: initialIdx,
      focusAngleDeg: -90,
      baseInnerR,
      baseOuterR: outerCoverageR,
      selectedSpanDeg: EXPANDED_SPAN_DEG,
      selectedRadiusBoost: 0,
      gapDeg: GAP_DEG,
    })
  );
  const currentGeomRef = useRef<WheelSliceGeometry[]>(geometries);
  const exitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  // Keep radii synchronized cleanly on viewport resize
  useEffect(() => {
    const resized = currentGeomRef.current.map((g) => ({
      ...g,
      innerR: g.isSelected ? baseInnerR * 0.96 : baseInnerR,
      outerR: outerCoverageR,
    }));
    currentGeomRef.current = resized;
    setGeometries(resized);
    const nextHubY = selectedIndex === null ? idleCy : expandedCy;
    hubYRef.current = nextHubY;
    setHubY(nextHubY);
  }, [viewport.w, viewport.h, baseInnerR, outerCoverageR, idleCy, expandedCy, selectedIndex]);

  // Weighty, damped expansion / collapse interpolation via Framer Motion.
  // useLayoutEffect runs before browser paint so capturing the live rotation angle
  // produces zero 1-frame snap or remount flicker.
  useLayoutEffect(() => {
    const target = computeEditorialWheelLayout({
      count: COUNT,
      selectedIndex,
      focusAngleDeg: -90,
      baseInnerR,
      baseOuterR: outerCoverageR,
      selectedSpanDeg: EXPANDED_SPAN_DEG,
      selectedRadiusBoost: 0,
      gapDeg: GAP_DEG,
    });

    const fromHubY = hubYRef.current;
    const toHubY = selectedIndex !== null ? expandedCy : idleCy;

    const wasIdle = prevSelectedIndexRef.current === null;
    prevSelectedIndexRef.current = selectedIndex;

    // Preserve exact angle captured on click when transitioning out of idle rotation
    const fromOffset =
      wasIdle && selectedIndex !== null ? pendingFromAngleRef.current : 0;
    pendingFromAngleRef.current = 0;

    // Keep neutral 0° initial state untouched without running a redundant collapse animation
    if (wasIdle && selectedIndex === null) {
      currentGeomRef.current = target;
      hubYRef.current = toHubY;
      setGeometries(target);
      setHubY(toHubY);
      setIsTransitioning(false);
      return;
    }

    const from = currentGeomRef.current.map((g) =>
      fromOffset !== 0
        ? {
            ...g,
            startAngleDeg: g.startAngleDeg + fromOffset,
            endAngleDeg: g.endAngleDeg + fromOffset,
            centerAngleDeg: g.centerAngleDeg + fromOffset,
          }
        : g
    );

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      currentGeomRef.current = target;
      hubYRef.current = toHubY;
      setGeometries(target);
      setHubY(toHubY);
      setIsTransitioning(false);
      return;
    }

    setIsTransitioning(true);
    // Sync immediate frame before browser paints to eliminate 1-frame jump
    currentGeomRef.current = from;
    setGeometries(from);

    const shortestDelta = (a: number, b: number) => {
      let d = ((b - a + 540) % 360) - 180;
      if (d < -180) d += 360;
      return d;
    };

    const deltas = target.map((t, i) => {
      const f = from[i];
      const startDelta = shortestDelta(f.startAngleDeg, t.startAngleDeg);
      const fromSpan = f.endAngleDeg - f.startAngleDeg;
      const targetSpan = t.endAngleDeg - t.startAngleDeg;
      return {
        fStart: f.startAngleDeg,
        dStart: startDelta,
        fSpan: fromSpan,
        dSpan: targetSpan - fromSpan,
        fInner: f.innerR,
        dInner: t.innerR - f.innerR,
        fOuter: f.outerR,
        dOuter: t.outerR - f.outerR,
        targetSelected: t.isSelected,
      };
    });

    const controls = animate(0, 1, {
      duration: 0.78,
      ease: [0.19, 1, 0.22, 1],
      onUpdate: (p) => {
        const nextY = fromHubY + (toHubY - fromHubY) * p;
        hubYRef.current = nextY;
        setHubY(nextY);

        const nextGeoms: WheelSliceGeometry[] = deltas.map((d, i) => {
          const startAngleDeg = d.fStart + d.dStart * p;
          const spanDeg = d.fSpan + d.dSpan * p;
          return {
            index: i,
            startAngleDeg,
            endAngleDeg: startAngleDeg + spanDeg,
            centerAngleDeg: startAngleDeg + spanDeg / 2,
            spanDeg,
            innerR: d.fInner + d.dInner * p,
            outerR: d.fOuter + d.dOuter * p,
            isSelected: d.targetSelected,
          };
        });
        currentGeomRef.current = nextGeoms;
        setGeometries(nextGeoms);
      },
      onComplete: () => {
        hubYRef.current = toHubY;
        currentGeomRef.current = target;
        setHubY(toHubY);
        setGeometries(target);
        setIsTransitioning(false);
      },
    });

    return () => controls.stop();
  }, [selectedIndex, baseInnerR, outerCoverageR, idleCy, expandedCy]);

  const isWheelExpanded = selectedIndex !== null;
  const isRotationReset = isWheelExpanded || isTransitioning;
  const isRotationPaused =
    isRotationReset ||
    drawerOpen ||
    isExiting ||
    isPointerInteracting ||
    isDragging ||
    isAutoPausedForDrag;

  // Apply manual drag rotation to outer wrapper & inverse rotation to upright labels and service photos
  const applyDragOffset = useCallback((deg: number) => {
    const invDeg = counterRotationDeg(deg);
    const wrap = dragWrapRef.current;
    if (wrap) {
      wrap.style.transform = `rotate(${deg.toFixed(3)}deg)`;
    }
    const labels = labelRefs.current;
    for (let i = 0; i < labels.length; i += 1) {
      const lbl = labels[i];
      if (lbl) {
        lbl.style.transform = `translate(-50%, -50%) rotate(${invDeg.toFixed(3)}deg)`;
      }
    }
    const photoGroups = imageDragRefs.current;
    for (let i = 0; i < photoGroups.length; i += 1) {
      const pg = photoGroups[i];
      if (pg) {
        pg.setAttribute('transform', `rotate(${invDeg.toFixed(3)})`);
      }
    }
  }, []);

  const stopInertia = useCallback(() => {
    if (inertiaRafRef.current) {
      window.cancelAnimationFrame(inertiaRafRef.current);
      inertiaRafRef.current = 0;
    }
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => stopInertia(), [stopInertia]);

  // Reset drag offset cleanly when transitioning into expanded/reset geometry
  useLayoutEffect(() => {
    if (isRotationReset) {
      stopInertia();
      dragOffsetRef.current = 0;
      velocityRef.current = 0;
      setIsAutoPausedForDrag(false);
      applyDragOffset(0);
    }
  }, [isRotationReset, stopInertia, applyDragOffset]);

  const startInertiaCoast = useCallback(() => {
    stopInertia();
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      if (Math.abs(velocityRef.current) > 0) {
        dragOffsetRef.current += velocityRef.current * dt;
        velocityRef.current = decayAngularVelocity(velocityRef.current, dt, 5.2);
        applyDragOffset(dragOffsetRef.current);
        inertiaRafRef.current = window.requestAnimationFrame(step);
      } else {
        inertiaRafRef.current = 0;
        resumeTimerRef.current = window.setTimeout(() => {
          setIsAutoPausedForDrag(false);
        }, 420);
      }
    };

    if (Math.abs(velocityRef.current) > 1.5) {
      setIsAutoPausedForDrag(true);
      inertiaRafRef.current = window.requestAnimationFrame(step);
    } else {
      velocityRef.current = 0;
      resumeTimerRef.current = window.setTimeout(() => {
        setIsAutoPausedForDrag(false);
      }, 360);
    }
  }, [stopInertia, applyDragOffset]);

  const handleStagePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isRotationReset || drawerOpen || isExiting) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, aside')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const cx = rect.left + idleCx;
      const cy = rect.top + hubYRef.current;

      stopInertia();
      velocityRef.current = 0;
      suppressNextClickRef.current = false;
      dragStateRef.current = {
        active: true,
        pointerId: e.pointerId,
        lastAngle: pointerAngleDeg(e.clientX, e.clientY, cx, cy),
        lastX: e.clientX,
        lastY: e.clientY,
        lastTime: performance.now(),
        totalDist: 0,
        dragged: false,
      };
      setIsPointerInteracting(true);
    },
    [isRotationReset, drawerOpen, isExiting, idleCx, stopInertia]
  );

  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const ds = dragStateRef.current;
      if (!ds.active || ds.pointerId !== e.pointerId) return;
      const stage = stageRef.current;
      if (!stage) return;

      const rect = stage.getBoundingClientRect();
      const cx = rect.left + idleCx;
      const cy = rect.top + hubYRef.current;

      const now = performance.now();
      const stepDist = Math.hypot(e.clientX - ds.lastX, e.clientY - ds.lastY);
      ds.totalDist += stepDist;
      ds.lastX = e.clientX;
      ds.lastY = e.clientY;

      const curAngle = pointerAngleDeg(e.clientX, e.clientY, cx, cy);
      const dAngle = shortestAngleDeltaDeg(ds.lastAngle, curAngle);
      ds.lastAngle = curAngle;

      if (!ds.dragged && isDragGesture(ds.totalDist)) {
        ds.dragged = true;
        suppressNextClickRef.current = true;
        setIsDragging(true);
        setIsAutoPausedForDrag(true);
        stage.setPointerCapture?.(e.pointerId);
      }

      if (ds.dragged) {
        dragOffsetRef.current += dAngle;
        const dt = Math.max(0.008, (now - ds.lastTime) / 1000);
        velocityRef.current = clampAngularVelocity(dAngle / dt, 180);
        applyDragOffset(dragOffsetRef.current);
      }
      ds.lastTime = now;
    },
    [idleCx, applyDragOffset]
  );

  const finishStagePointer = useCallback(
    (e?: React.PointerEvent<HTMLDivElement>) => {
      const ds = dragStateRef.current;
      if (!ds.active) return;
      if (e && ds.pointerId !== null && e.pointerId !== ds.pointerId) return;

      const wasDragged = ds.dragged;
      ds.active = false;
      ds.pointerId = null;
      ds.dragged = false;
      setIsDragging(false);
      setIsPointerInteracting(false);

      if (wasDragged) {
        startInertiaCoast();
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 60);
      } else {
        velocityRef.current = 0;
        setIsAutoPausedForDrag(false);
      }
    },
    [startInertiaCoast]
  );

  const activeService: EditorialService | null =
    selectedIndex !== null ? EDITORIAL_SERVICES[selectedIndex] : null;
  const hoveredSibling: EditorialService | null =
    selectedIndex !== null &&
    hoveredIndex !== null &&
    hoveredIndex !== selectedIndex
      ? EDITORIAL_SERVICES[hoveredIndex]
      : null;

  const handleSelectSlice = useCallback(
    (index: number) => {
      if (isExiting || drawerOpen || suppressNextClickRef.current) return;
      if (selectedIndex === null) {
        pendingFromAngleRef.current =
          dragOffsetRef.current + readCssRotationDeg(rotorRef.current);
      }
      setSelectedIndex(index);
    },
    [isExiting, drawerOpen, selectedIndex]
  );

  const handleReset = useCallback(() => {
    if (isExiting) return;
    setSelectedIndex(null);
  }, [isExiting]);

  // Cinematic downward exit choreography revealing the service's warm natural canvas beneath
  const handleExplore = useCallback(() => {
    if (!activeService || isExiting) return;
    setIsExiting(true);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delayMs = prefersReduced ? 80 : 620;

    exitTimerRef.current = window.setTimeout(() => {
      navigate(`/services/${activeService.slug}`, {
        state: { from: 'home' },
      });
    }, delayMs);
  }, [activeService, isExiting, navigate]);

  // Precision machined degree ticks around the inner bezel ring (60 subtle hairlines)
  const degreeTicks = useMemo(() => {
    const ringInner = baseInnerR + (isMobile ? 9 : 14);
    return Array.from({ length: 60 }, (_, i) => {
      const major = i % 5 === 0;
      const angle = i * 6 - 90;
      const p1 = polarToPoint(localC, localC, ringInner, angle);
      const p2 = polarToPoint(
        localC,
        localC,
        ringInner + (major ? (isMobile ? 6 : 8) : isMobile ? 3 : 4),
        angle
      );
      return { i, major, p1, p2 };
    });
  }, [localC, baseInnerR, isMobile]);

  const compassRadius =
    Math.min(viewport.w, viewport.h) * (isWheelExpanded ? 0.54 : 0.415);

  const titleFontSize = isMobile
    ? 8.8
    : isTablet
      ? 13
      : Math.min(16.5, Math.max(13.5, viewport.w * 0.0112));

  // Precompute geometry paths & label coordinates inside local square canvas space
  const sliceData = useMemo(() => {
    const photoScaleBase = Math.max(viewport.w, viewport.h);
    return EDITORIAL_SERVICES.map((service, idx) => {
      const g = geometries[idx];
      const isSelected = selectedIndex === idx;
      const isCollapsedSibling = selectedIndex !== null && !isSelected;

      const wedgePath = buildAnnularWedgePath(
        localC,
        localC,
        g.innerR,
        g.outerR,
        g.startAngleDeg,
        g.endAngleDeg
      );

      // Keep photo centered in the visible wedge while covering every corner across 360° upright counter-rotation
      const idleAnchorR = idleLabelR + (isMobile ? 12 : 24);
      const visibleCornerR = Math.hypot(viewport.w / 2, viewport.h / 2) + 28;
      const anchor = isSelected
        ? { x: localC, y: localC - hubY * 0.44 }
        : polarToPoint(
            localC,
            localC,
            isCollapsedSibling ? baseInnerR + 90 : idleAnchorR,
            g.centerAngleDeg
          );

      // Upright label coordinates: true circle during idle rotation so labels never clip
      const labelPos = isCollapsedSibling
        ? (() => {
            const viewAnchor = computeVisibleWedgeAnchor(
              viewport.w,
              viewport.h,
              idleCx,
              hubY,
              g.innerR,
              g.centerAngleDeg,
              0.46,
              20
            );
            return {
              x: localC + (viewAnchor.x - idleCx),
              y: localC + (viewAnchor.y - hubY),
            };
          })()
        : polarToPoint(localC, localC, idleLabelR, g.centerAngleDeg);

      const photoSize = isSelected
        ? Math.max(photoScaleBase * 1.24, outerCoverageR * 1.4)
        : isCollapsedSibling
          ? computeUprightImageBoxSize({
              innerR: g.innerR,
              outerR: Math.hypot(viewport.w / 2, viewport.h * 0.35) + 40,
              halfSpanDeg: Math.max(20, (g.endAngleDeg - g.startAngleDeg) / 2),
              anchorR: baseInnerR + 90,
              marginPx: 24,
            })
          : computeUprightImageBoxSize({
              innerR: baseInnerR,
              outerR: visibleCornerR,
              halfSpanDeg: 30,
              anchorR: idleAnchorR,
              marginPx: 24,
            });

      return {
        service,
        idx,
        isSelected,
        isCollapsedSibling,
        wedgePath,
        anchor,
        labelPos,
        photoSize,
      };
    });
  }, [
    geometries,
    selectedIndex,
    localC,
    viewport.w,
    viewport.h,
    idleCx,
    hubY,
    baseInnerR,
    idleLabelR,
  ]);

  return (
    <div
      ref={stageRef}
      className="fixed inset-0 h-[100dvh] w-full overflow-clip select-none"
      data-wheel-state={
        isExiting ? 'exiting' : isWheelExpanded ? 'expanded' : 'idle'
      }
      data-rotation-paused={isRotationPaused ? 'true' : 'false'}
      data-rotation-dragging={isDragging ? 'true' : 'false'}
      data-rotation-period-sec={ROTATION_PERIOD_SEC}
      style={{
        backgroundColor: activeService ? activeService.tint : '#F3F0EA',
        transition: 'background-color 520ms cubic-bezier(0.19, 1, 0.22, 1)',
        touchAction: isRotationReset ? 'auto' : 'none',
        cursor: isDragging ? 'grabbing' : isRotationReset ? 'default' : 'grab',
      }}
      onPointerDown={handleStagePointerDown}
      onPointerMove={handleStagePointerMove}
      onPointerUp={finishStagePointer}
      onPointerCancel={finishStagePointer}
      onPointerLeave={(e) => {
        setHoveredIndex(null);
        if (!dragStateRef.current.active) setIsPointerInteracting(false);
        else finishStagePointer(e);
      }}
    >
      {/* Entire Full-Screen Physical Wheel Stage — glides smoothly downward when EXPLORE is clicked */}
      <motion.div
        initial={
          returningFromService
            ? { y: '52vh', opacity: 0, scale: 0.94 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        animate={
          isExiting
            ? { y: '114vh', opacity: 0, scale: 0.91 }
            : { y: 0, opacity: 1, scale: 1 }
        }
        transition={
          isExiting
            ? { duration: 0.64, ease: [0.32, 0, 0.16, 1] }
            : { duration: 0.72, ease: [0.19, 1, 0.22, 1] }
        }
        className="relative h-full w-full will-change-transform"
      >
        {/* Outer manual drag rotation layer wrapping zero-CPU CSS 90s auto-spin rotor */}
        <div
          ref={dragWrapRef}
          className="a3-wheel-drag-wrap absolute"
          style={{
            width: `${stageSize}px`,
            height: `${stageSize}px`,
            left: `${idleCx - localC}px`,
            top: `${hubY - localC}px`,
            transform: 'rotate(0deg)',
          }}
        >
        <div
          ref={rotorRef}
          className="a3-wheel-rotor relative h-full w-full"
          data-paused={isRotationPaused ? 'true' : 'false'}
          data-reset={isRotationReset ? 'true' : 'false'}
        >
          <svg
            viewBox={`0 0 ${stageSize} ${stageSize}`}
            width={stageSize}
            height={stageSize}
            className="block h-full w-full"
            role="group"
            aria-label="Full-screen interactive circular service wheel with six services"
          >
            <defs>
              {/* Soft directional daylight glaze */}
              <linearGradient
                id="fs-daylight-glaze"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(255, 252, 245, 0.11)" />
                <stop offset="48%" stopColor="rgba(255, 255, 255, 0)" />
                <stop offset="100%" stopColor="rgba(16, 21, 19, 0.18)" />
              </linearGradient>

              {/* Soft dark scrim behind expanded panoramic typography */}
              <radialGradient id="fs-expanded-scrim" cx="50%" cy="32%" r="58%">
                <stop offset="0%" stopColor="rgba(14, 19, 17, 0.56)" />
                <stop offset="56%" stopColor="rgba(14, 19, 17, 0.28)" />
                <stop offset="100%" stopColor="rgba(14, 19, 17, 0)" />
              </radialGradient>

              {/* Targeted radial label vignette so white titles remain crisp over light UI photography */}
              <radialGradient id="fs-label-vignette" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(14, 19, 17, 0.68)" />
                <stop offset="46%" stopColor="rgba(14, 19, 17, 0.42)" />
                <stop offset="76%" stopColor="rgba(14, 19, 17, 0.14)" />
                <stop offset="100%" stopColor="rgba(14, 19, 17, 0)" />
              </radialGradient>

              {sliceData.map(({ service, wedgePath }) => (
                <clipPath
                  key={`fs-clip-${service.slug}`}
                  id={`fs-wedge-${service.slug}`}
                >
                  <path d={wedgePath} />
                </clipPath>
              ))}
            </defs>

            {/* Six Physically Layered Edge-to-Edge Photographic Segments */}
            {sliceData.map(
              ({
                service,
                idx,
                isSelected,
                isCollapsedSibling,
                wedgePath,
                anchor,
                labelPos,
                photoSize,
              }) => {
                const isHovered = hoveredIndex === idx;
                const drawPhotoSize = isHovered ? photoSize * 1.04 : photoSize;
                const washOpacity = isSelected
                  ? 0.28
                  : isHovered
                    ? isCollapsedSibling
                      ? 0.42
                      : 0.16
                    : isCollapsedSibling
                      ? 0.62
                      : 0.34;

                return (
                  <g key={service.slug}>
                    <path
                      d={wedgePath}
                      fill={service.color}
                      className="pointer-events-none"
                    />

                    <g
                      clipPath={`url(#fs-wedge-${service.slug})`}
                      className="pointer-events-none"
                    >
                      <g transform={`translate(${anchor.x}, ${anchor.y})`}>
                        <g
                          ref={(el) => {
                            imageDragRefs.current[idx] = el;
                          }}
                          transform="rotate(0)"
                        >
                          <g className="a3-photo-auto">
                            <image
                              href={service.image}
                              x={-drawPhotoSize / 2}
                              y={-drawPhotoSize / 2}
                              width={drawPhotoSize}
                              height={drawPhotoSize}
                              preserveAspectRatio="xMidYMid slice"
                              data-upright-photo={service.slug}
                              style={{
                                opacity: isCollapsedSibling
                                  ? isHovered
                                    ? 0.88
                                    : 0.56
                                  : 0.96,
                                transition:
                                  'opacity 380ms cubic-bezier(0.19, 1, 0.22, 1)',
                              }}
                            />
                          </g>
                        </g>
                      </g>

                      <path
                        d={wedgePath}
                        fill={service.color}
                        fillOpacity={washOpacity}
                        style={{
                          transition:
                            'fill-opacity 340ms cubic-bezier(0.19, 1, 0.22, 1)',
                        }}
                      />

                      <path d={wedgePath} fill="url(#fs-daylight-glaze)" />

                      {!isSelected && !isCollapsedSibling && (
                        <circle
                          cx={labelPos.x}
                          cy={labelPos.y}
                          r={isMobile ? 112 : 228}
                          fill="url(#fs-label-vignette)"
                          style={{
                            opacity: isHovered ? 0.78 : 0.96,
                            transition: 'opacity 300ms ease',
                          }}
                        />
                      )}

                      {isSelected && (
                        <path d={wedgePath} fill="url(#fs-expanded-scrim)" />
                      )}

                      {/* Recessed dark chamfer line along interior perimeter */}
                      <path
                        d={wedgePath}
                        fill="none"
                        stroke="rgba(14, 19, 17, 0.28)"
                        strokeWidth={isMobile ? 4.5 : 6.5}
                      />
                    </g>

                    {/* Crisp warm-ivory outer bezel dividing wedges */}
                    <path
                      d={wedgePath}
                      fill="none"
                      stroke="#F4F1EB"
                      strokeWidth={isMobile ? 2.2 : 2.8}
                      className="pointer-events-none"
                    />

                    {/* Exact curved wedge interactive hit target rotating in lockstep */}
                    <path
                      d={wedgePath}
                      fill="transparent"
                      role="button"
                      tabIndex={0}
                      aria-pressed={isSelected}
                      aria-label={`${service.index}. ${service.title} — ${
                        isSelected ? 'Expanded' : 'Click to expand'
                      }`}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelectSlice(idx)}
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectSlice(idx);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    />
                  </g>
                );
              }
            )}

            {/* Outer compass ring */}
            <circle
              cx={localC}
              cy={localC}
              r={compassRadius}
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="0.9"
              className="pointer-events-none"
            />

            {/* Inner engraved bezel ring + 60 precision degree ticks */}
            <circle
              cx={localC}
              cy={localC}
              r={baseInnerR + (isMobile ? 9 : 14)}
              fill="none"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="0.9"
              className="pointer-events-none"
            />
            <g className="pointer-events-none">
              {degreeTicks.map((t) => (
                <line
                  key={t.i}
                  x1={t.p1.x}
                  y1={t.p1.y}
                  x2={t.p2.x}
                  y2={t.p2.y}
                  stroke={
                    t.major ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.3)'
                  }
                  strokeWidth={t.major ? 1.15 : 0.75}
                />
              ))}
            </g>
          </svg>

          {/* GPU-cached HTML Upright Counter-Rotating Labels (exact lockstep with 90s wheel spin) */}
          {sliceData.map(({ service, idx, isSelected, isCollapsedSibling, labelPos }) => {
            if (isSelected) return null;
            const isHovered = hoveredIndex === idx;

            if (isCollapsedSibling) {
              return (
                <div
                  key={`lbl-${service.slug}`}
                  className="pointer-events-none absolute font-mono select-none"
                  style={{
                    left: `${labelPos.x}px`,
                    top: `${labelPos.y}px`,
                    transform: 'translate(-50%, -50%)',
                    fontSize: isMobile ? '10px' : '12.5px',
                    fontWeight: isHovered ? 600 : 500,
                    letterSpacing: '0.16em',
                    color: isHovered ? '#FFFFFF' : 'rgba(255,255,255,0.9)',
                    textShadow: '0 1px 6px rgba(10, 14, 12, 0.65)',
                  }}
                >
                  {service.index}
                </div>
              );
            }

            return (
              <div
                key={`lbl-${service.slug}`}
                ref={(el) => {
                  labelRefs.current[idx] = el;
                }}
                className="a3-label-upright pointer-events-none absolute flex flex-col items-center text-center select-none"
                style={{
                  left: `${labelPos.x}px`,
                  top: `${labelPos.y}px`,
                  width: isMobile ? '118px' : '240px',
                  transform: 'translate(-50%, -50%) rotate(0deg)',
                }}
              >
                <div className="a3-label-auto">
                <div
                  className="flex flex-col items-center transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)]"
                  style={{
                    transform: isHovered ? 'scale(1.045)' : 'scale(1)',
                  }}
                >
                  <span
                    className="font-mono text-white/92"
                    style={{
                      fontSize: isMobile ? '8.5px' : '10.5px',
                      letterSpacing: '0.26em',
                      textShadow: '0 1px 8px rgba(10, 14, 12, 0.72)',
                    }}
                  >
                    {service.index}
                  </span>
                  <span
                    className="my-1.5 sm:my-2 block h-px bg-white/65"
                    style={{ width: isMobile ? '16px' : '24px' }}
                    aria-hidden="true"
                  />
                  {service.wheelLines.map((line) => (
                    <span
                      key={line}
                      className="block font-sans uppercase text-white leading-[1.28]"
                      style={{
                        fontSize: `${titleFontSize}px`,
                        fontWeight: isHovered ? 700 : 600,
                        letterSpacing: isMobile ? '0.04em' : '0.12em',
                        textShadow:
                          '0 2px 10px rgba(10, 14, 12, 0.72), 0 1px 2px rgba(10, 14, 12, 0.65)',
                      }}
                    >
                      {line}
                    </span>
                  ))}
                </div>
                </div>
              </div>
            );
          })}
        </div>
        </div>

        {/* Soft stationary contact shadow beneath the porcelain center hub */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full"
          style={{
            left: `${idleCx}px`,
            top: `${hubY + 5}px`,
            width: `${(baseInnerR + (isMobile ? 24 : 38)) * 2}px`,
            height: `${(baseInnerR + (isMobile ? 24 : 38)) * 2}px`,
            transform: 'translate(-50%, -50%)',
            background:
              'radial-gradient(circle, rgba(15, 20, 18, 0.34) 52%, rgba(15, 20, 18, 0.14) 74%, rgba(15, 20, 18, 0) 100%)',
          }}
        />

        {/* Refined Expanded Panoramic Typography & EXPLORE CTA */}
        <AnimatePresence mode="wait">
          {activeService && !isExiting && (
            <motion.div
              key={activeService.slug}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.42, delay: 0.12, ease: [0.19, 1, 0.22, 1] }}
              className="pointer-events-none absolute inset-x-0 flex flex-col items-center text-center px-6"
              style={{
                top: isMobile ? '13%' : '14.5%',
              }}
            >
              <div className="pointer-events-auto max-w-3xl flex flex-col items-center gap-4 sm:gap-5">
                <div
                  className="inline-flex items-center gap-3 text-xs text-white/92"
                  style={{ textShadow: '0 1px 10px rgba(10,14,12,0.52)' }}
                >
                  <span className="font-mono tracking-[0.22em]">
                    {activeService.index}
                  </span>
                  <span className="h-px w-6 bg-white/55" aria-hidden="true" />
                  <span className="font-sans text-xs sm:text-sm font-medium tracking-[0.04em]">
                    {activeService.shortTag}
                  </span>
                </div>

                <h1
                  className="font-display text-4xl sm:text-6xl lg:text-[4.45rem] font-normal tracking-[-0.025em] leading-[1.03] text-white"
                  style={{ textShadow: '0 4px 28px rgba(10,14,12,0.44)' }}
                >
                  {activeService.title}
                </h1>

                <p
                  className="max-w-xl text-sm sm:text-lg font-normal leading-relaxed text-white/92"
                  style={{ textShadow: '0 2px 16px rgba(10,14,12,0.5)' }}
                >
                  {activeService.summary}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-5 pt-2 sm:pt-3">
                  <button
                    type="button"
                    onClick={handleExplore}
                    className="group inline-flex items-center gap-3 rounded-full bg-[#FFFFFF] px-9 py-4 text-xs sm:text-[12.5px] font-semibold uppercase tracking-[0.24em] text-[#1B201E] shadow-[0_10px_30px_rgba(14,19,17,0.24)] border border-[#ECE8E0] transition-all duration-300 hover:scale-[1.025] hover:shadow-[0_14px_38px_rgba(14,19,17,0.3)] cursor-pointer whitespace-nowrap"
                  >
                    <span>Explore</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 border-b border-white/65 pb-1 text-[11.5px] font-medium uppercase tracking-[0.2em] text-white/92 transition-colors hover:border-white hover:text-white cursor-pointer whitespace-nowrap"
                    style={{ textShadow: '0 1px 8px rgba(10,14,12,0.48)' }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>All Services</span>
                  </button>

                  {activeService.demoUrl && (
                    <a
                      href={activeService.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-[#1B201E]/35 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_8px_24px_rgba(14,19,17,0.2)] transition-all duration-300 hover:bg-white hover:text-[#1B201E] whitespace-nowrap"
                    >
                      <span>{activeService.demoLabel ?? 'Try This Demo'}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}

                  {activeService.catalogueUrl && (
                    <a
                      href={activeService.catalogueUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 rounded-full bg-[#1F7A4C] border border-white/30 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_8px_24px_rgba(14,19,17,0.24)] transition-all duration-300 hover:bg-[#17603B] whitespace-nowrap"
                    >
                      <WhatsAppIcon className="h-4 w-4 shrink-0" />
                      <span>{activeService.catalogueLabel ?? 'View Our Catalogue'}</span>
                      <ExternalLink className="h-3.5 w-3.5 opacity-85" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle hover preview label when hovering a compressed bottom rim segment */}
        <AnimatePresence>
          {hoveredSibling && !isExiting && (
            <motion.div
              key={hoveredSibling.slug}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.16 }}
              className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center"
            >
              <span className="rounded-full bg-[#1B201E]/86 px-4 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-white shadow-[0_6px_20px_rgba(14,19,17,0.25)]">
                {hoveredSibling.index} · {hoveredSibling.title}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Physical Porcelain Center Hub with Exact A + Orbit Logo */}
        <button
          type="button"
          onClick={handleReset}
          aria-label={
            selectedIndex !== null
              ? 'Reset service wheel to show all six services equally'
              : 'A³ Cube Technologies'
          }
          className="absolute flex items-center justify-center rounded-full overflow-hidden bg-[#FFFFFF] border-[1.5px] border-[#DFDAD0] shadow-[inset_0_2px_4px_rgba(255,255,255,0.95),inset_0_-2px_6px_rgba(20,24,22,0.06),0_12px_34px_rgba(14,19,17,0.24)] transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:scale-[1.035] cursor-pointer"
          style={{
            left: `${idleCx}px`,
            top: `${hubY}px`,
            width: `${baseInnerR * 2}px`,
            height: `${baseInnerR * 2}px`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <AnimatedCenterLogo
            maskId="a3-desktop-hub-logo-mask"
            className="w-[62%] h-[62%]"
          />
        </button>

        {/* Minimal Floating Corner Brand Badge & Circular Menu Control */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between p-5 sm:p-7">
          <button
            type="button"
            onClick={handleReset}
            className="pointer-events-auto inline-flex items-center rounded-full bg-[#FFFFFF] border border-[#E4DFD5] px-4 py-2 font-display text-sm font-medium tracking-tight text-[#1B201E] shadow-[0_6px_22px_rgba(14,19,17,0.1)] transition-transform duration-200 hover:scale-[1.02] cursor-pointer"
          >
            <A3Text /> Cube Technologies
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#FFFFFF] border border-[#E4DFD5] text-[#1B201E] shadow-[0_6px_22px_rgba(14,19,17,0.1)] transition-transform duration-200 hover:scale-105 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {/* Quiet bottom whisper hint only in idle state */}
        <AnimatePresence>
          {selectedIndex === null && !isExiting && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-none absolute inset-x-0 bottom-5 text-center text-[10.5px] font-medium uppercase tracking-[0.28em] text-white/90"
              style={{ textShadow: '0 1px 10px rgba(10, 14, 12, 0.6)' }}
            >
              Select a segment to explore
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Minimal Editorial Slide-Over Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-40 bg-[#1B201E]/40"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.32, ease: [0.19, 1, 0.22, 1] }}
              aria-label="Site navigation"
              className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-[#FFFFFF] text-[#1B201E] border-l border-[#E6E2DA] shadow-[-16px_0_48px_rgba(14,19,17,0.14)] flex flex-col justify-between p-7 sm:p-9 overflow-y-auto"
            >
              <div className="space-y-9">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <BrandLogo size="sm" className="h-8 w-auto" />
                    <span className="font-display text-base font-medium">
                      <A3Text /> Cube Technologies
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6E2DA] hover:border-[#1B201E] transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="space-y-1">
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#757B75] pb-2">
                    Explore
                  </p>
                  {NAV_ROUTES.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setDrawerOpen(false)}
                      className="block py-2 font-display text-2xl font-medium text-[#1B201E] hover:opacity-65 transition-opacity"
                    >
                      {toTitleCase(item.label)}
                    </Link>
                  ))}
                </nav>

                <div className="border-t border-[#E6E2DA] pt-6 space-y-2.5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#757B75]">
                    Six Services
                  </p>
                  {EDITORIAL_SERVICES.map((svc) => (
                    <Link
                      key={svc.slug}
                      to={`/services/${svc.slug}`}
                      state={{ from: 'home' }}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-3 py-1 text-sm text-[#545B56] hover:text-[#1B201E] transition-colors"
                    >
                      <span
                        className="font-mono text-xs tabular-nums"
                        style={{ color: svc.color }}
                      >
                        {svc.index}
                      </span>
                      <span>{svc.title}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E6E2DA] pt-6 space-y-1.5 text-xs text-[#757B75]">
                <a
                  href={OFFICIAL_CONTACT.emailHref}
                  className="block text-[#1B201E] font-medium hover:underline"
                >
                  {OFFICIAL_CONTACT.email}
                </a>
                <a
                  href={OFFICIAL_CONTACT.phoneHref}
                  className="block tabular-nums hover:text-[#1B201E]"
                >
                  {OFFICIAL_CONTACT.phoneDisplay}
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
