import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  WHEEL_SERVICES,
  type WheelServiceItem,
} from '../data/wheelServices';
import { A3Text } from './BrandMark';
import { ServiceShowcaseVisual } from './ServiceShowcaseVisual';
import { ServiceWheelIcon } from './ServiceWheelIcon';

interface ServiceInterfaceModalProps {
  service: WheelServiceItem | null;
  onClose: () => void;
  onSelectService: (service: WheelServiceItem) => void;
}

/**
 * Full-screen futuristic service interface overlay opened from the 3D Service Wheel.
 * Features a prominent BACK TO SERVICE WHEEL control, PREV/NEXT traversal,
 * bespoke interactive visual stage, capabilities, delivery flow, and prefilled enquiry CTA.
 */
export function ServiceInterfaceModal({
  service,
  onClose,
  onSelectService,
}: ServiceInterfaceModalProps) {
  const currentIndex = service
    ? WHEEL_SERVICES.findIndex((item) => item.id === service.id)
    : -1;

  const prevService =
    currentIndex >= 0
      ? WHEEL_SERVICES[(currentIndex - 1 + WHEEL_SERVICES.length) % WHEEL_SERVICES.length]
      : null;
  const nextService =
    currentIndex >= 0
      ? WHEEL_SERVICES[(currentIndex + 1) % WHEEL_SERVICES.length]
      : null;

  const accentText =
    service?.accent === 'violet'
      ? 'text-[#A855F7]'
      : service?.accent === 'silver'
        ? 'text-[#E2E8F0]'
        : 'text-[#38BDF8]';

  const accentBorder =
    service?.accent === 'violet'
      ? 'border-[#A855F7]/35'
      : service?.accent === 'silver'
        ? 'border-white/25'
        : 'border-[#38BDF8]/35';

  return (
    <AnimatePresence>
      {service && (
        <motion.div
          key="service-interface-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[80] overflow-y-auto bg-[#020409]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-interface-title"
        >
          {/* Per-service atmospheric backdrop matching Berry Dial chapter */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 transition-all duration-700"
            style={{ background: service.ambientRadial }}
          />

          {/* Faint kinetic watermark word behind chapter hero */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 top-24 flex justify-center overflow-hidden"
          >
            <motion.span
              key={`modal-wm-${service.id}`}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 0.045, x: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-bold uppercase tracking-[0.16em] text-white whitespace-nowrap select-none text-[18vw] sm:text-[13rem] leading-none"
            >
              {service.watermarkWord}
            </motion.span>
          </div>

          {/* Top Command Bar */}
          <div className="sticky top-0 z-20 border-b border-white/10 bg-[#03060E]">
            <div className="mx-auto max-w-7xl px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/18 bg-[#080F1E] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F1F5F9] transition-colors hover:border-[#38BDF8]/60 hover:text-white cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 text-[#38BDF8]" />
                <span>Back to Service Wheel</span>
              </button>

              <div className="flex items-center gap-3">
                <span className="hidden sm:inline font-mono text-xs tracking-[0.22em] text-[#8493AB]">
                  {service.index} / {WHEEL_SERVICES.length}
                </span>
                {prevService && (
                  <button
                    type="button"
                    onClick={() => onSelectService(prevService)}
                    aria-label={`Previous service: ${prevService.title}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-[#080D18] text-[#CBD5E1] hover:border-[#38BDF8]/50 hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                )}
                {nextService && (
                  <button
                    type="button"
                    onClick={() => onSelectService(nextService)}
                    aria-label={`Next service: ${nextService.title}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-[#080D18] text-[#CBD5E1] hover:border-[#38BDF8]/50 hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Main Animated Experience Content */}
          <motion.div
            key={service.id}
            initial={{ opacity: 0, y: 20, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 py-12 sm:py-16 space-y-12"
          >
            {/* Hero Header + Bespoke Showcase Visual */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${accentBorder} bg-[#070D1B] ${accentText}`}
                  >
                    <ServiceWheelIcon id={service.id} className="h-5 w-5" />
                  </span>
                  <div className="space-y-0.5">
                    <p className={`font-mono text-[11px] uppercase tracking-[0.26em] ${accentText}`}>
                      {service.chapterNote}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#64748B]">
                      <A3Text /> Cube Technologies
                    </p>
                  </div>
                </div>

                <h2
                  id="service-interface-title"
                  className="font-display text-4xl sm:text-5xl xl:text-6xl font-semibold tracking-tight leading-[1.06] text-metallic"
                >
                  {service.title}
                </h2>

                <p className="text-lg sm:text-xl font-light text-[#E2E8F0] leading-relaxed">
                  {service.tagline}
                </p>

                <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed max-w-xl">
                  {service.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to={`/contact?service=${encodeURIComponent(service.enquiryOption)}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-7 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_0_32px_rgba(37,99,235,0.3)] transition-opacity hover:opacity-92"
                  >
                    Start Project Enquiry
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#080D1A] px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#CBD5E1] hover:border-white/35 hover:text-white cursor-pointer"
                  >
                    Back to Wheel
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <ServiceShowcaseVisual id={service.id} />
              </div>
            </div>

            <div className="hairline-divider" />

            {/* Capabilities + Deliverables */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 surface-glass rounded-2xl p-7 sm:p-9 space-y-6">
                <p className={`font-mono text-[11px] uppercase tracking-[0.24em] ${accentText}`}>
                  Core Capabilities
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {service.capabilities.map((cap) => (
                    <div
                      key={cap}
                      className="flex items-start gap-3 rounded-xl border border-white/8 bg-[#050912] p-4"
                    >
                      <Check className={`h-4 w-4 shrink-0 mt-0.5 ${accentText}`} />
                      <span className="text-sm leading-snug text-[#E2E8F0]">{cap}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 surface-glass rounded-2xl p-7 sm:p-9 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A855F7]">
                    Included Deliverables
                  </p>
                  <div className="space-y-3">
                    {service.deliverables.map((del) => (
                      <div
                        key={del}
                        className="flex items-center gap-3 rounded-xl border border-white/8 bg-[#050912] px-4 py-3.5 text-sm text-[#F1F5F9]"
                      >
                        <Sparkles className="h-4 w-4 text-[#A855F7] shrink-0" />
                        <span>{del}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#64748B]">
                  Every build is scoped around your goals, timeline, and required integrations.
                </p>
              </div>
            </div>

            {/* Architecture / Delivery Pipeline */}
            <div className="space-y-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#8493AB]">
                Engineering Flow
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {service.flowSteps.map((node, idx) => (
                  <div
                    key={node.step}
                    className="surface-glass rounded-2xl p-6 space-y-2.5"
                  >
                    <span className={`font-mono text-xs tracking-[0.22em] ${accentText}`}>
                      0{idx + 1}
                    </span>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {node.step}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#94A3B8]">
                      {node.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
