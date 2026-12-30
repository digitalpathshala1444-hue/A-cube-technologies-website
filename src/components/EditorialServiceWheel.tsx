import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion } from 'framer-motion';
import { ArrowRight, ExternalLink, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  EDITORIAL_SERVICES,
  type EditorialService,
} from '../data/editorialServices';
import {
  buildAnnularWedgePath,
  computeEditorialWheelLayout,
  getWedgeLabelPosition,
  polarToPoint,
  type WheelSliceGeometry,
} from '../utils/editorialWheelMath';
import { BrandLogo } from './BrandMark';
import { WhatsAppIcon } from './WhatsAppIcon';

interface EditorialServiceWheelProps {
  /** Optional initial selected slice slug when returning from a service page */
  initialSlug?: string | null;
  /** Where Back to Services returns; defaults to '/' */
  returnSource?: 'home' | 'services';
}

const COUNT = EDITORIAL_SERVICES.length;
const SVG_SIZE = 680;
const CX = SVG_SIZE / 2;
const CY = SVG_SIZE / 2;
const BASE_INNER_R = 104;
const BASE_OUTER_R = 276;
const SELECTED_SPAN = 112;
const SELECTED_BOOST = 26;
const GAP_DEG = 2.4;

/**
 * Driscoll's Berry Dial–inspired 6-section interactive circular service wheel.
 * Implements the full 7-step choreography:
 *   1. Displays complete circular wheel centered on a clean white editorial canvas
 *   2. Clicking any wedge smoothly rotates & expands that section outward
 *   3. Reveals an elegant EXPLORE button below the expanded wheel
 *   4. Clicking EXPLORE glides the entire circular wheel smoothly downward
 *   5. Wheel gradually exits below the viewport
 *   6. Navigates to the dedicated service page (/services/:slug)
 *   7. Returning brings the wheel smoothly back into view
 */
export function EditorialServiceWheel({
  initialSlug = null,
  returnSource = 'home',
}: EditorialServiceWheelProps) {
  const navigate = useNavigate();

  const initialIdx = useMemo(() => {
    if (!initialSlug) return null;
    const found = EDITORIAL_SERVICES.findIndex((s) => s.slug === initialSlug);
    return found >= 0 ? found : null;
  }, [initialSlug]);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(initialIdx);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isExiting, setIsExiting] = useState(false);

  // Interpolated wedge geometries animated only during selection transitions (zero idle churn)
  const [geometries, setGeometries] = useState<WheelSliceGeometry[]>(() =>
    computeEditorialWheelLayout({
      count: COUNT,
      selectedIndex: initialIdx,
      baseInnerR: BASE_INNER_R,
      baseOuterR: BASE_OUTER_R,
      selectedSpanDeg: SELECTED_SPAN,
      selectedRadiusBoost: SELECTED_BOOST,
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

  // Animate each wedge's start/end angles and inner/outer radii smoothly via Framer Motion
  useEffect(() => {
    const target = computeEditorialWheelLayout({
      count: COUNT,
      selectedIndex,
      baseInnerR: BASE_INNER_R,
      baseOuterR: BASE_OUTER_R,
      selectedSpanDeg: SELECTED_SPAN,
      selectedRadiusBoost: SELECTED_BOOST,
      gapDeg: GAP_DEG,
    });

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      currentGeomRef.current = target;
      setGeometries(target);
      return;
    }

    const from = currentGeomRef.current;

    // Shortest angular interpolation so wedges never spin backward awkwardly
    const shortestDelta = (a: number, b: number) => {
      let d = ((b - a + 540) % 360) - 180;
      if (d < -180) d += 360;
      return d;
    };

    const deltas = target.map((t, i) => {
      const f = from[i];
      const startDelta = shortestDelta(f.startAngleDeg, t.startAngleDeg);
      const endAngleContinuous = t.startAngleDeg + t.spanDeg;
      const fromSpan = f.endAngleDeg - f.startAngleDeg;
      const targetSpan = endAngleContinuous - t.startAngleDeg;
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
      duration: 0.62,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (p) => {
        const next: WheelSliceGeometry[] = deltas.map((d, i) => {
          const startAngleDeg = d.fStart + d.dStart * p;
          const spanDeg = d.fSpan + d.dSpan * p;
          const endAngleDeg = startAngleDeg + spanDeg;
          return {
            index: i,
            startAngleDeg,
            endAngleDeg,
            centerAngleDeg: startAngleDeg + spanDeg / 2,
            spanDeg,
            innerR: d.fInner + d.dInner * p,
            outerR: d.fOuter + d.dOuter * p,
            isSelected: d.targetSelected,
          };
        });
        currentGeomRef.current = next;
        setGeometries(next);
      },
      onComplete: () => {
        currentGeomRef.current = target;
        setGeometries(target);
      },
    });

    return () => controls.stop();
  }, [selectedIndex]);

  const activeService: EditorialService | null =
    selectedIndex !== null ? EDITORIAL_SERVICES[selectedIndex] : null;
  // Heading, description, and content change ONLY on manual selection (never automatically on hover)
  const previewService: EditorialService | null = activeService;

  const handleSelectSlice = useCallback(
    (index: number) => {
      if (isExiting) return;
      setSelectedIndex(index);
    },
    [isExiting]
  );

  const handleReset = useCallback(() => {
    if (isExiting) return;
    setSelectedIndex(null);
  }, [isExiting]);

  // Step 4, 5 & 6: Smoothly glide entire wheel downward off-screen before revealing the service page
  const handleExplore = useCallback(() => {
    if (!activeService || isExiting) return;
    setIsExiting(true);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delayMs = prefersReduced ? 80 : 640;

    exitTimerRef.current = window.setTimeout(() => {
      navigate(`/services/${activeService.slug}`, {
        state: { from: returnSource },
      });
    }, delayMs);
  }, [activeService, isExiting, navigate, returnSource]);

  // Outer compass hairline ticks for tactile craft feel (pure editorial minimalism)
  const guideTicks = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const angle = i * 10 - 90;
        const p1 = polarToPoint(CX, CY, 314, angle);
        const p2 = polarToPoint(CX, CY, i % 3 === 0 ? 326 : 321, angle);
        return { i, p1, p2, major: i % 3 === 0 };
      }),
    []
  );

  return (
    <div
      className="relative flex flex-col items-center w-full"
      data-wheel-state={isExiting ? 'exiting' : selectedIndex !== null ? 'expanded' : 'idle'}
    >
      {/* Wheel Stage — glides smoothly downward and disappears when EXPLORE is clicked */}
      <motion.div
        initial={{ y: 24, opacity: 0, scale: 0.97 }}
        animate={
          isExiting
            ? { y: '105vh', opacity: 0, scale: 0.9 }
            : { y: 0, opacity: 1, scale: 1 }
        }
        transition={
          isExiting
            ? { duration: 0.68, ease: [0.32, 0, 0.24, 1] }
            : { duration: 0.72, ease: [0.22, 1, 0.36, 1] }
        }
        className="relative w-full max-w-[330px] sm:max-w-[430px] lg:max-w-[460px] aspect-square select-none"
      >
        <svg
          viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
          className="h-full w-full overflow-visible"
          role="group"
          aria-label="Interactive circular service wheel with six services"
        >
          <defs>
            {EDITORIAL_SERVICES.map((service, idx) => {
              const g = geometries[idx];
              const wedgePath = buildAnnularWedgePath(
                CX,
                CY,
                g.innerR,
                g.outerR,
                g.startAngleDeg,
                g.endAngleDeg
              );
              return (
                <clipPath key={`clip-${service.slug}`} id={`editorial-wedge-${service.slug}`}>
                  <path d={wedgePath} />
                </clipPath>
              );
            })}
          </defs>

          {/* Quiet hairline compass ring outside the wheel */}
          <circle
            cx={CX}
            cy={CY}
            r="312"
            fill="none"
            stroke="#E6E2DA"
            strokeWidth="1"
          />
          {guideTicks.map((t) => (
            <line
              key={t.i}
              x1={t.p1.x}
              y1={t.p1.y}
              x2={t.p2.x}
              y2={t.p2.y}
              stroke={t.major ? '#ABA69B' : '#DDD8CE'}
              strokeWidth={t.major ? 1.2 : 0.9}
            />
          ))}

          {/* Six Photographic Natural-Color Wedges */}
          {EDITORIAL_SERVICES.map((service, idx) => {
            const g = geometries[idx];
            const isSelected = selectedIndex === idx;
            const isHovered = hoveredIndex === idx;
            const isDimmed = selectedIndex !== null && !isSelected;
            const wedgePath = buildAnnularWedgePath(
              CX,
              CY,
              g.innerR,
              g.outerR,
              g.startAngleDeg,
              g.endAngleDeg
            );

            // Position photo generously around wedge center so photography stays crisp & framed
            const photoCenter = polarToPoint(
              CX,
              CY,
              (g.innerR + g.outerR) * 0.52,
              g.centerAngleDeg
            );
            const photoSize = isSelected ? 480 : 360;

            // Keep text upright and comfortably centered inside each slice
            const labelPos = getWedgeLabelPosition(
              CX,
              CY,
              g.innerR,
              g.outerR,
              g.centerAngleDeg,
              isSelected ? 0.57 : 0.59
            );

            const lineGap = isSelected ? 16 : 13;
            const startY =
              labelPos.y - ((service.wheelLines.length - 1) * lineGap) / 2;

            return (
              <g
                key={service.slug}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${service.index}. ${service.title} — ${
                  isSelected ? 'Selected' : 'Click to expand'
                }`}
                onClick={() => handleSelectSlice(idx)}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectSlice(idx);
                  }
                }}
                className="cursor-pointer focus:outline-none focus-visible:opacity-90"
                style={{
                  opacity: isDimmed ? 0.72 : 1,
                  transition: 'opacity 280ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {/* Solid natural pigment fallback beneath photograph */}
                <path d={wedgePath} fill={service.color} />

                {/* Cropped editorial studio photograph */}
                <g clipPath={`url(#editorial-wedge-${service.slug})`}>
                  <image
                    href={service.image}
                    x={photoCenter.x - photoSize / 2}
                    y={photoCenter.y - photoSize / 2}
                    width={photoSize}
                    height={photoSize}
                    preserveAspectRatio="xMidYMid slice"
                    style={{
                      opacity: isSelected ? 0.92 : isHovered ? 0.85 : 0.6,
                      transition: 'opacity 320ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                  {/* Measured natural pigment wash for consistent 4.5:1+ white text legibility */}
                  <path
                    d={wedgePath}
                    fill={service.color}
                    fillOpacity={isSelected ? 0.54 : isHovered ? 0.5 : 0.62}
                    style={{
                      transition: 'fill-opacity 320ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                </g>

                {/* Clean hairline edge matching selected pigment or warm white canvas */}
                <path
                  d={wedgePath}
                  fill="none"
                  stroke={isSelected ? '#1B201E' : '#FFFFFF'}
                  strokeWidth={isSelected ? 2.5 : 2}
                />

                {/* Crisp editorial service number above title */}
                <text
                  x={labelPos.x}
                  y={startY - (isSelected ? 20 : 15)}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="rgba(255,255,255,0.92)"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize={isSelected ? '11.5' : '10'}
                  letterSpacing="1.8"
                  className="pointer-events-none select-none"
                  style={{ textShadow: '0 1px 3px rgba(15, 20, 18, 0.42)' }}
                >
                  {service.index}
                </text>

                {/* Upright clearly visible service name */}
                {service.wheelLines.map((line, lineIdx) => (
                  <text
                    key={`${service.slug}-${line}`}
                    x={labelPos.x}
                    y={startY + lineIdx * lineGap}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#FFFFFF"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontWeight={isSelected ? '700' : '600'}
                    fontSize={isSelected ? '13.5' : '11.4'}
                    letterSpacing="0.85"
                    className="pointer-events-none select-none"
                    style={{ textShadow: '0 1px 4px rgba(15, 20, 18, 0.5)' }}
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}

          {/* Inner crisp cream collar around center logo medallion */}
          <circle
            cx={CX}
            cy={CY}
            r={BASE_INNER_R - 4}
            fill="#FFFFFF"
            stroke="#E6E2DA"
            strokeWidth="1.5"
          />
        </svg>

        {/* Center Brand Medallion — click to reset wheel back to balanced 6-slice view */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <button
            type="button"
            onClick={handleReset}
            aria-label={
              selectedIndex !== null
                ? 'Reset service wheel to show all six services equally'
                : 'A³ Cube Technologies'
            }
            className="pointer-events-auto flex h-[28%] w-[28%] flex-col items-center justify-center rounded-full border border-[#E6E2DA] bg-[#FFFFFF] px-2 transition-colors hover:border-[#ABA69B] cursor-pointer"
          >
            <BrandLogo size="sm" className="w-[54%] h-auto object-contain" />
          </button>
        </div>
      </motion.div>

      {/* Step 3: Refined Editorial Readout + EXPLORE Trigger directly below the wheel */}
      <motion.div
        animate={isExiting ? { opacity: 0, y: 28 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-2xl mt-3 sm:mt-4 min-h-[124px] flex flex-col items-center text-center px-4"
      >
        <AnimatePresence mode="wait">
          {previewService ? (
            <motion.div
              key={previewService.slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center gap-2.5"
            >
              <div className="flex items-center gap-2 text-xs text-[#757B75]">
                <span className="font-mono tabular-nums">{previewService.index}</span>
                <span aria-hidden="true">·</span>
                <span style={{ color: previewService.color }} className="font-medium">
                  {previewService.shortTag}
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#1B201E]">
                {previewService.title}
              </h2>

              <p className="max-w-lg text-sm leading-relaxed text-[#545B56]">
                {previewService.summary}
              </p>

              {/* Show prominent EXPLORE button once a section is clicked/selected (Step 3) */}
              {selectedIndex !== null ? (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1.5">
                  <button
                    type="button"
                    onClick={handleExplore}
                    style={{ backgroundColor: previewService.color }}
                    className="inline-flex items-center gap-2.5 rounded-full px-8 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                  >
                    <span>Explore</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 rounded-full border border-[#D8D3C9] bg-[#FFFFFF] px-5 py-3 text-xs font-medium text-[#545B56] transition-colors hover:border-[#1B201E] hover:text-[#1B201E] cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>All six</span>
                  </button>
                  {previewService.demoUrl && (
                    <a
                      href={previewService.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#1B201E] bg-[#FFFFFF] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1B201E] transition-colors hover:bg-[#1B201E] hover:text-white whitespace-nowrap"
                    >
                      <span>{previewService.demoLabel ?? 'Try This Demo'}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {previewService.catalogueUrl && (
                    <a
                      href={previewService.catalogueUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#1F7A4C] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#17603B] whitespace-nowrap"
                    >
                      <WhatsAppIcon className="h-4 w-4 shrink-0" />
                      <span>{previewService.catalogueLabel ?? 'View Our Catalogue'}</span>
                      <ExternalLink className="h-3.5 w-3.5 opacity-85" />
                    </a>
                  )}
                </div>
              ) : (
                <p className="pt-0.5 text-xs text-[#757B75]">
                  Click any section on the wheel to expand and explore
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="idle-prompt"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="flex flex-col items-center gap-2 pt-1"
            >
              <p className="font-display text-xl sm:text-2xl text-[#1B201E]">
                Choose a discipline to begin
              </p>
              <p className="max-w-md text-sm text-[#545B56] leading-relaxed">
                Select any of the six sections above to expand its story and open the dedicated
                service page.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Accessible clean typographic index bar below for rapid switching (mobile & keyboard friendly) */}
      <motion.nav
        aria-label="Quick service selector"
        animate={isExiting ? { opacity: 0, y: 20 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mt-5 w-full max-w-5xl border-t border-[#E6E2DA] pt-4 px-2"
      >
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {EDITORIAL_SERVICES.map((service, idx) => {
            const active = selectedIndex === idx;
            return (
              <button
                key={service.slug}
                type="button"
                onClick={() => handleSelectSlice(idx)}
                className={`relative pb-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'text-[#1B201E]' : 'text-[#757B75] hover:text-[#1B201E]'
                }`}
              >
                <span className="font-mono text-[11px] mr-1.5 tabular-nums opacity-70">
                  {service.index}
                </span>
                <span>{service.title}</span>
                {active && (
                  <motion.span
                    layoutId="editorial-wheel-tab-underline"
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 bottom-0 h-[2px]"
                    style={{ backgroundColor: service.color }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </motion.nav>
    </div>
  );
}
