import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, RotateCcw, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  EDITORIAL_SERVICES,
  type EditorialService,
} from '../data/editorialServices';
import { NAV_ROUTES, OFFICIAL_CONTACT } from '../data/siteData';
import {
  buildAnnularWedgePath,
  polarToPoint,
} from '../utils/editorialWheelMath';
import { A3Text, BrandLogo } from './BrandMark';
import { AnimatedCenterLogo } from './AnimatedCenterLogo';

interface MobileHalfWheelProps {
  initialSlug?: string | null;
  returningFromService?: boolean;
}

const COUNT = EDITORIAL_SERVICES.length;
const SLICE_SPAN = 360 / COUNT;
const GAP_DEG = 0.7;

const toTitleCase = (raw: string) =>
  raw
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

// Concise single/two-word mobile wedge labels so text stays balanced inside rotating 60° slices
const MOBILE_WEDGE_LABEL: Record<string, [string, string?]> = {
  'website-development': ['WEBSITE', 'DEV'],
  'app-development': ['APP', 'DEV'],
  'whatsapp-bot-development': ['WHATSAPP', 'BOT'],
  'software-pos-billing-setup': ['POS &', 'BILLING'],
  'telegram-bot-development': ['TELEGRAM', 'BOT'],
  'web-page-development': ['WEB', 'PAGES'],
};

/**
 * Dedicated mobile-only (< 768px) editorial homepage with an intentional rising half service wheel
 * anchored at the bottom edge of the screen. Rotates continuously counterclockwise (90s/rev) via
 * pure GPU-composited CSS keyframes while displaying the exact animated A + Orbit logo hub.
 */
export function MobileHalfWheel({
  initialSlug = null,
  returningFromService = false,
}: MobileHalfWheelProps) {
  const navigate = useNavigate();

  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? Math.max(320, window.innerWidth) : 390,
    h: typeof window !== 'undefined' ? Math.max(520, window.innerHeight) : 844,
  }));

  useEffect(() => {
    const update = () => {
      const w = Math.max(320, window.innerWidth);
      const h = Math.max(520, window.innerHeight);
      setViewport((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  const initialIdx = useMemo(() => {
    if (!initialSlug) return null;
    const found = EDITORIAL_SERVICES.findIndex((s) => s.slug === initialSlug);
    return found >= 0 ? found : null;
  }, [initialSlug]);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(initialIdx);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeService: EditorialService | null =
    selectedIndex !== null ? EDITORIAL_SERVICES[selectedIndex] : null;

  // Responsive rising half-wheel proportions (arcs cleanly past edges on small & large phones)
  const wheelR = Math.round(Math.min(Math.max(viewport.w * 0.72, 248), 344));
  const innerR = Math.round(Math.max(52, Math.min(68, viewport.w * 0.158)));
  const stageSize = wheelR * 2;
  const localC = wheelR;
  const labelR = innerR + (wheelR - innerR) * 0.56;
  // Position wheel center near the very bottom so the upper half + full center hub sit prominently on screen
  const hubFromBottom = Math.round(innerR * 0.92);
  const visibleWheelHeight = wheelR + hubFromBottom + 14;

  const slices = useMemo(() => {
    return EDITORIAL_SERVICES.map((service, idx) => {
      const centerAngleDeg = -90 + idx * SLICE_SPAN;
      const startAngleDeg = centerAngleDeg - SLICE_SPAN / 2 + GAP_DEG / 2;
      const endAngleDeg = centerAngleDeg + SLICE_SPAN / 2 - GAP_DEG / 2;
      const wedgePath = buildAnnularWedgePath(
        localC,
        localC,
        innerR,
        wheelR,
        startAngleDeg,
        endAngleDeg
      );
      const anchor = polarToPoint(localC, localC, wheelR * 0.52, centerAngleDeg);
      const labelPos = polarToPoint(localC, localC, labelR, centerAngleDeg);
      const photoSize = wheelR * 1.15;
      return {
        service,
        idx,
        wedgePath,
        anchor,
        labelPos,
        photoSize,
      };
    });
  }, [localC, innerR, wheelR, labelR]);

  const degreeTicks = useMemo(() => {
    const ringInner = innerR + 8;
    return Array.from({ length: 60 }, (_, i) => {
      const major = i % 5 === 0;
      const angle = i * 6 - 90;
      const p1 = polarToPoint(localC, localC, ringInner, angle);
      const p2 = polarToPoint(localC, localC, ringInner + (major ? 6 : 3), angle);
      return { i, major, p1, p2 };
    });
  }, [localC, innerR]);

  const handleSelect = useCallback((idx: number) => {
    setSelectedIndex(idx);
  }, []);

  const handleReset = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const handleExplore = useCallback(() => {
    if (!activeService) return;
    navigate(`/services/${activeService.slug}`, {
      state: { from: 'home' },
    });
  }, [activeService, navigate]);

  return (
    <motion.div
      initial={returningFromService ? { opacity: 0.4, y: 12 } : { opacity: 1, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.19, 1, 0.22, 1] }}
      className="relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col justify-between select-none"
      style={{
        backgroundColor: activeService ? activeService.tint : '#F7F6F3',
        transition: 'background-color 480ms cubic-bezier(0.19, 1, 0.22, 1)',
      }}
      data-mobile-half-wheel="true"
      data-rotation-period-sec="90"
      data-wheel-state={activeService ? 'selected' : 'idle'}
    >
      {/* Minimal Floating Mobile Header */}
      <div className="relative z-30 flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center rounded-full bg-[#FFFFFF] border border-[#E4DFD5] px-3.5 py-2 font-display text-[13px] font-medium tracking-tight text-[#1B201E] shadow-[0_4px_16px_rgba(14,19,17,0.08)] cursor-pointer"
        >
          <A3Text /> Cube Technologies
        </button>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFFFF] border border-[#E4DFD5] text-[#1B201E] shadow-[0_4px_16px_rgba(14,19,17,0.08)] cursor-pointer"
        >
          <Menu className="h-[18px] w-[18px]" />
        </button>
      </div>

      {/* Upper Open Editorial Showcase Area — generous breathing room above the rising half-wheel */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-center text-center px-6 py-4 min-h-[260px]">
        <AnimatePresence mode="wait">
          {!activeService ? (
            <motion.div
              key="idle-copy"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.19, 1, 0.22, 1] }}
              className="max-w-xs flex flex-col items-center gap-3.5"
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#757B75]">
                Engineering the Digital Future
              </p>
              <h1 className="font-display text-[2.05rem] leading-[1.09] font-normal tracking-[-0.02em] text-[#1B201E]">
                Six digital disciplines, crafted with clarity.
              </h1>
              <p className="text-sm leading-relaxed text-[#545B56] max-w-[270px]">
                Tap any rotating segment below to preview our work and explore details.
              </p>

              {/* Quick numeric selector bar for effortless thumb access */}
              <div
                className="flex items-center justify-center gap-2 pt-2"
                role="group"
                aria-label="Select service by number"
              >
                {EDITORIAL_SERVICES.map((svc, idx) => (
                  <button
                    key={svc.slug}
                    type="button"
                    onClick={() => handleSelect(idx)}
                    aria-label={`${svc.index}. ${svc.title}`}
                    className="h-8 w-8 rounded-full border border-[#DDD8CE] bg-[#FFFFFF] font-mono text-[10px] font-medium text-[#545B56] shadow-[0_2px_8px_rgba(14,19,17,0.05)] active:scale-95 transition-transform cursor-pointer"
                  >
                    {svc.index}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={activeService.slug}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
              className="w-full max-w-sm flex flex-col items-center gap-3"
            >
              <div className="inline-flex items-center gap-2.5 text-[11px] text-[#545B56]">
                <span
                  className="font-mono font-medium tracking-[0.2em]"
                  style={{ color: activeService.color }}
                >
                  {activeService.index}
                </span>
                <span className="h-px w-5 bg-[#CFCBC2]" aria-hidden="true" />
                <span className="font-medium tracking-[0.02em]">
                  {activeService.shortTag}
                </span>
              </div>

              <h1 className="font-display text-[1.95rem] leading-[1.08] font-normal tracking-[-0.02em] text-[#1B201E]">
                {activeService.title}
              </h1>

              <p className="text-[13.5px] leading-relaxed text-[#545B56] max-w-[300px]">
                {activeService.summary}
              </p>

              {/* Compact studio photography preview matching the selected wedge */}
              <div
                className="w-[164px] aspect-[4/3] overflow-hidden rounded-xl border shadow-[0_8px_22px_rgba(14,19,17,0.09)] my-1"
                style={{ borderColor: activeService.borderTint }}
              >
                <img
                  src={activeService.image}
                  alt={activeService.imageAlt}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex items-center justify-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={handleExplore}
                  style={{ backgroundColor: activeService.color }}
                  className="inline-flex items-center gap-2.5 rounded-full px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white shadow-[0_8px_22px_rgba(14,19,17,0.18)] active:scale-[0.97] transition-transform cursor-pointer"
                >
                  <span>Explore</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 border-b border-[#B7B2A8] pb-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#545B56] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Intentional Rising Half Service Wheel anchored at the very bottom edge */}
      <div
        className="relative w-full overflow-hidden shrink-0"
        style={{ height: `${visibleWheelHeight}px` }}
      >
        {/* Subtle top rim shadow anchoring the curved wheel arch softly into the page canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 rounded-full"
          style={{
            width: `${stageSize + 20}px`,
            height: `${stageSize + 20}px`,
            bottom: `${hubFromBottom - wheelR - 10}px`,
            transform: 'translateX(-50%)',
            boxShadow: '0 -14px 40px rgba(27, 32, 30, 0.14)',
          }}
        />

        {/* Continuous 90s Counterclockwise Rotating Half-Wheel Container */}
        <div
          className="a3-wheel-rotor absolute"
          data-paused={drawerOpen ? 'true' : 'false'}
          style={{
            width: `${stageSize}px`,
            height: `${stageSize}px`,
            left: '50%',
            bottom: `${hubFromBottom - wheelR}px`,
            marginLeft: `${-wheelR}px`,
          }}
        >
          <svg
            viewBox={`0 0 ${stageSize} ${stageSize}`}
            width={stageSize}
            height={stageSize}
            className="block h-full w-full"
            role="group"
            aria-label="Mobile half service wheel with six rotating services"
          >
            <defs>
              <linearGradient
                id="mob-daylight"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(255,252,245,0.12)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0)" />
                <stop offset="100%" stopColor="rgba(16,21,19,0.2)" />
              </linearGradient>

              <radialGradient id="mob-label-vignette" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(14,19,17,0.68)" />
                <stop offset="52%" stopColor="rgba(14,19,17,0.38)" />
                <stop offset="100%" stopColor="rgba(14,19,17,0)" />
              </radialGradient>

              {slices.map(({ service, wedgePath }) => (
                <clipPath
                  key={`mob-clip-${service.slug}`}
                  id={`mob-wedge-${service.slug}`}
                >
                  <path d={wedgePath} />
                </clipPath>
              ))}
            </defs>

            {slices.map(({ service, idx, wedgePath, anchor, labelPos, photoSize }) => {
              const isSelected = selectedIndex === idx;
              return (
                <g key={service.slug}>
                  <path
                    d={wedgePath}
                    fill={service.color}
                    className="pointer-events-none"
                  />

                  <g
                    clipPath={`url(#mob-wedge-${service.slug})`}
                    className="pointer-events-none"
                  >
                    <image
                      href={service.image}
                      x={anchor.x - photoSize / 2}
                      y={anchor.y - photoSize / 2}
                      width={photoSize}
                      height={photoSize}
                      preserveAspectRatio="xMidYMid slice"
                      style={{
                        opacity: isSelected ? 1 : 0.9,
                        transition: 'opacity 320ms ease',
                      }}
                    />

                    <path
                      d={wedgePath}
                      fill={service.color}
                      fillOpacity={isSelected ? 0.16 : 0.36}
                      style={{ transition: 'fill-opacity 320ms ease' }}
                    />

                    <path d={wedgePath} fill="url(#mob-daylight)" />

                    <circle
                      cx={labelPos.x}
                      cy={labelPos.y}
                      r={74}
                      fill="url(#mob-label-vignette)"
                    />

                    <path
                      d={wedgePath}
                      fill="none"
                      stroke="rgba(14,19,17,0.28)"
                      strokeWidth="4"
                    />
                  </g>

                  {/* Crisp outer warm-ivory enamel seam */}
                  <path
                    d={wedgePath}
                    fill="none"
                    stroke={isSelected ? '#FFFFFF' : '#F4F1EB'}
                    strokeWidth={isSelected ? 3.5 : 2.2}
                    className="pointer-events-none"
                  />

                  {/* Touch hit area rotating in lockstep with each segment */}
                  <path
                    d={wedgePath}
                    fill="transparent"
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`${service.index}. ${service.title}`}
                    onClick={() => handleSelect(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelect(idx);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  />
                </g>
              );
            })}

            {/* Outer wheel porcelain rim */}
            <circle
              cx={localC}
              cy={localC}
              r={wheelR - 1.5}
              fill="none"
              stroke="#F4F1EB"
              strokeWidth="3.5"
              className="pointer-events-none"
            />

            {/* Engraved inner instrument bezel ring + 60 subtle degree ticks */}
            <circle
              cx={localC}
              cy={localC}
              r={innerR + 8}
              fill="none"
              stroke="rgba(255,255,255,0.36)"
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
                    t.major ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.3)'
                  }
                  strokeWidth={t.major ? 1.15 : 0.75}
                />
              ))}
            </g>
          </svg>

          {/* Upright Counter-Rotating Labels aligned cleanly inside each mobile segment */}
          {slices.map(({ service, idx, labelPos }) => {
            const isSelected = selectedIndex === idx;
            const lines = MOBILE_WEDGE_LABEL[service.slug] ?? [service.title, undefined];
            return (
              <div
                key={`mob-lbl-${service.slug}`}
                className="a3-label-upright pointer-events-none absolute flex flex-col items-center text-center select-none"
                style={{
                  left: `${labelPos.x}px`,
                  top: `${labelPos.y}px`,
                  width: '92px',
                }}
              >
                <div
                  className="flex flex-col items-center transition-transform duration-250"
                  style={{ transform: isSelected ? 'scale(1.12)' : 'scale(1)' }}
                >
                  <span
                    className="font-mono text-[9px] text-white/95 tracking-[0.2em]"
                    style={{ textShadow: '0 1px 6px rgba(10,14,12,0.75)' }}
                  >
                    {service.index}
                  </span>
                  <span
                    className="my-1 block h-px w-3.5 bg-white/65"
                    aria-hidden="true"
                  />
                  <span
                    className="font-sans text-[10px] font-semibold uppercase tracking-[0.06em] leading-[1.2] text-white"
                    style={{
                      textShadow: '0 1px 8px rgba(10,14,12,0.8)',
                    }}
                  >
                    {lines[0]}
                  </span>
                  {lines[1] && (
                    <span
                      className="font-sans text-[10px] font-semibold uppercase tracking-[0.06em] leading-[1.2] text-white"
                      style={{
                        textShadow: '0 1px 8px rgba(10,14,12,0.8)',
                      }}
                    >
                      {lines[1]}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Soft stationary contact shadow beneath the porcelain center hub */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 rounded-full"
          style={{
            width: `${(innerR + 22) * 2}px`,
            height: `${(innerR + 22) * 2}px`,
            bottom: `${hubFromBottom - innerR - 22}px`,
            transform: 'translateX(-50%)',
            background:
              'radial-gradient(circle, rgba(15,20,18,0.34) 52%, rgba(15,20,18,0.12) 74%, rgba(15,20,18,0) 100%)',
          }}
        />

        {/* Prominent Centered Porcelain Hub displaying the EXACT animated A + Orbit logo */}
        <button
          type="button"
          onClick={handleReset}
          aria-label={
            activeService
              ? 'Reset selection'
              : 'A³ Cube Technologies'
          }
          className="absolute left-1/2 z-20 flex items-center justify-center rounded-full overflow-hidden bg-[#FFFFFF] border-[1.5px] border-[#DFDAD0] shadow-[inset_0_2px_4px_rgba(255,255,255,0.95),inset_0_-2px_5px_rgba(20,24,22,0.06),0_10px_28px_rgba(14,19,17,0.22)] active:scale-95 transition-transform cursor-pointer"
          style={{
            width: `${innerR * 2}px`,
            height: `${innerR * 2}px`,
            bottom: `${hubFromBottom - innerR}px`,
            transform: 'translateX(-50%)',
          }}
        >
          <AnimatedCenterLogo
            maskId="a3-mobile-hub-logo-mask"
            className="w-[62%] h-[62%]"
          />
        </button>
      </div>

      {/* Slide-Over Mobile Navigation Drawer */}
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
              transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
              aria-label="Site navigation"
              className="fixed inset-y-0 right-0 z-50 w-[86%] max-w-xs bg-[#FFFFFF] text-[#1B201E] border-l border-[#E6E2DA] shadow-[-12px_0_40px_rgba(14,19,17,0.16)] flex flex-col justify-between p-6 overflow-y-auto"
            >
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <BrandLogo size="sm" className="h-8 w-auto" />
                    <span className="font-display text-sm font-medium">
                      <A3Text /> Cube Technologies
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E2DA] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="space-y-1">
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#757B75] pb-1.5">
                    Explore
                  </p>
                  {NAV_ROUTES.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setDrawerOpen(false)}
                      className="block py-2 font-display text-xl font-medium text-[#1B201E]"
                    >
                      {toTitleCase(item.label)}
                    </Link>
                  ))}
                </nav>

                <div className="border-t border-[#E6E2DA] pt-5 space-y-2">
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#757B75]">
                    Six Services
                  </p>
                  {EDITORIAL_SERVICES.map((svc) => (
                    <Link
                      key={svc.slug}
                      to={`/services/${svc.slug}`}
                      state={{ from: 'home' }}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-3 py-1 text-sm text-[#545B56]"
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

              <div className="border-t border-[#E6E2DA] pt-5 space-y-1 text-xs text-[#757B75]">
                <a
                  href={OFFICIAL_CONTACT.emailHref}
                  className="block text-[#1B201E] font-medium"
                >
                  {OFFICIAL_CONTACT.email}
                </a>
                <a href={OFFICIAL_CONTACT.phoneHref} className="block tabular-nums">
                  {OFFICIAL_CONTACT.phoneDisplay}
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
