import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ExternalLink } from 'lucide-react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import {
  EDITORIAL_SERVICES,
  getEditorialServiceBySlug,
} from '../data/editorialServices';
import { REAL_PROJECTS } from '../data/siteData';
import { ProjectBrowserCard } from '../components/ProjectBrowserCard';
import { ProjectDetailModal } from '../components/ProjectDetailModal';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import type { RealProjectItem } from '../data/siteData';

/**
 * Dedicated editorial service page (/services/:slug) revealed after the circular wheel
 * smoothly glides downwards. Includes prominent Back to Services navigation back to the wheel.
 */
export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const service = getEditorialServiceBySlug(slug);
  const [selectedProject, setSelectedProject] = useState<RealProjectItem | null>(null);

  if (!service) {
    return <Navigate to="/services" replace />;
  }

  const currentIdx = EDITORIAL_SERVICES.findIndex((s) => s.slug === service.slug);
  const prevService =
    EDITORIAL_SERVICES[(currentIdx - 1 + EDITORIAL_SERVICES.length) % EDITORIAL_SERVICES.length];
  const nextService = EDITORIAL_SERVICES[(currentIdx + 1) % EDITORIAL_SERVICES.length];

  const stateFrom = (location.state as { from?: 'home' | 'services' } | null)?.from;
  const backTarget =
    stateFrom === 'services'
      ? `/services?selected=${service.slug}`
      : '/';
  const backState =
    stateFrom === 'services'
      ? undefined
      : { returningFromService: true };

  const relatedProjects = REAL_PROJECTS.filter((p) =>
    service.relatedProjectIds.includes(p.id)
  );

  return (
    <motion.div
      initial={{ opacity: 0.4, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: [0.19, 1, 0.22, 1] }}
      className="pt-20 bg-[#FFFFFF] text-[#1B201E]"
    >
      {/* Top Back to Services bar */}
      <div className="border-b border-[#E6E2DA] bg-[#FFFFFF]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            to={backTarget}
            state={backState}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1B201E] hover:opacity-70 transition-opacity whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" style={{ color: service.color }} />
            <span>Back to Services</span>
          </Link>

          <div className="flex items-center gap-3 text-xs text-[#757B75] font-mono tabular-nums">
            <span>
              {service.index} / 0{EDITORIAL_SERVICES.length}
            </span>
          </div>
        </div>
      </div>

      {/* Editorial Hero Split — Clean White + Natural Pigment Tint */}
      <section
        style={{ backgroundColor: service.tint }}
        className="border-b border-[#E6E2DA]"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-2 text-xs text-[#545B56]">
              <span className="font-mono tabular-nums">{service.index}</span>
              <span aria-hidden="true">·</span>
              <span style={{ color: service.color }} className="font-semibold">
                {service.title}
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight leading-[1.08] text-[#1B201E]">
              {service.heroHeadline}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#545B56]">
              {service.heroLead}
            </p>

            <p className="text-sm sm:text-base leading-relaxed text-[#545B56] max-w-xl">
              {service.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={`/contact?service=${encodeURIComponent(service.enquiryOption)}`}
                style={{ backgroundColor: service.color }}
                className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-opacity hover:opacity-90 whitespace-nowrap"
              >
                <span>Start a Project</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={backTarget}
                state={backState}
                className="inline-flex items-center gap-2 rounded-full border border-[#D4CFC4] bg-[#FFFFFF] px-6 py-3.5 text-xs font-medium text-[#1B201E] hover:border-[#1B201E] transition-colors whitespace-nowrap"
              >
                Back to Wheel
              </Link>
              {service.demoUrl && (
                <a
                  href={service.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#1B201E] bg-transparent px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1B201E] hover:bg-[#1B201E] hover:text-white transition-colors whitespace-nowrap"
                >
                  <span>{service.demoLabel ?? 'Try This Demo'}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {service.catalogueUrl && (
                <a
                  href={service.catalogueUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#1F7A4C] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#17603B] whitespace-nowrap"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>{service.catalogueLabel ?? 'View Our Catalogue'}</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-85" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div
              className="overflow-hidden rounded-2xl border bg-[#EFECE6]"
              style={{ borderColor: service.borderTint }}
            >
              <img
                src={service.image}
                alt={service.imageAlt}
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated 3-Part Service Showcase */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-20 sm:py-24 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium tracking-wide" style={{ color: service.color }}>
            {service.showcaseHeading}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1B201E]">
            Tailored around how your business actually operates.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {service.showcases.map((item, idx) => (
            <article
              key={item.title}
              className="border-t pt-6 flex flex-col justify-between gap-6"
              style={{ borderColor: service.borderTint }}
            >
              <div className="space-y-3">
                <span className="font-mono text-xs tabular-nums text-[#757B75]">
                  0{idx + 1}
                </span>
                <h3 className="font-display text-2xl font-medium text-[#1B201E]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#545B56]">{item.caption}</p>
              </div>
              <ul className="space-y-2.5 pt-2">
                {item.details.map((detail) => (
                  <li
                    key={detail}
                    className="flex items-start gap-2.5 text-sm text-[#1B201E]"
                  >
                    <Check
                      className="h-4 w-4 shrink-0 mt-0.5"
                      style={{ color: service.color }}
                    />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {service.demoUrl && (
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-6 sm:p-7"
            style={{
              backgroundColor: service.tint,
              borderColor: service.borderTint,
            }}
          >
            <div className="space-y-1">
              <p className="font-display text-xl sm:text-2xl font-medium text-[#1B201E]">
                Experience the POS &amp; billing workflow live.
              </p>
              <p className="text-sm text-[#545B56]">
                Explore invoicing, counter checkout, and inventory screens right in your browser.
              </p>
            </div>
            <a
              href={service.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ backgroundColor: service.color }}
              className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <span>{service.demoLabel ?? 'Try This Demo'}</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )}
        {service.catalogueUrl && (
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-6 sm:p-7"
            style={{
              backgroundColor: service.tint,
              borderColor: service.borderTint,
            }}
          >
            <div className="space-y-1">
              <p className="font-display text-xl sm:text-2xl font-medium text-[#1B201E]">
                Browse our official WhatsApp Business Catalogue.
              </p>
              <p className="text-sm text-[#545B56]">
                View services and packages directly on WhatsApp across mobile and desktop.
              </p>
            </div>
            <a
              href={service.catalogueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1F7A4C] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#17603B] whitespace-nowrap shrink-0"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>{service.catalogueLabel ?? 'View Our Catalogue'}</span>
              <ExternalLink className="h-4 w-4 opacity-85" />
            </a>
          </div>
        )}
      </section>

      {/* Deliverables & Calm Process */}
      <section className="bg-[#F7F6F3] border-y border-[#E6E2DA]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs font-medium tracking-wide" style={{ color: service.color }}>
              Included deliverables
            </p>
            <h2 className="font-display text-3xl font-medium tracking-tight text-[#1B201E]">
              Everything needed for a smooth launch.
            </h2>
            <ul className="divide-y divide-[#E6E2DA] border-t border-b border-[#E6E2DA]">
              {service.deliverables.map((del) => (
                <li
                  key={del}
                  className="py-4 flex items-center gap-3 text-sm sm:text-base text-[#1B201E]"
                >
                  <Check className="h-4 w-4 shrink-0" style={{ color: service.color }} />
                  <span>{del}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-medium tracking-wide text-[#757B75]">
              How we work together
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {service.process.map((step, idx) => (
                <div
                  key={step.step}
                  className="editorial-surface rounded-2xl p-6 space-y-2.5"
                >
                  <span
                    className="font-mono text-xs tabular-nums font-medium"
                    style={{ color: service.color }}
                  >
                    0{idx + 1}
                  </span>
                  <h3 className="font-display text-xl font-medium text-[#1B201E]">
                    {step.step}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#545B56]">{step.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Related Live Work */}
      {relatedProjects.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 sm:px-8 py-20 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-wide text-[#757B75]">
                Related live work
              </p>
              <h2 className="font-display text-3xl font-medium text-[#1B201E]">
                Selected deployments
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B201E] hover:opacity-70 transition-opacity"
            >
              <span>View all 5 projects</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProjects.map((project) => (
              <ProjectBrowserCard
                key={project.id}
                project={project}
                onInspect={setSelectedProject}
              />
            ))}
          </div>
        </section>
      )}

      {/* Prev / Back to Services / Next Footer Navigation */}
      <section className="border-t border-[#E6E2DA] bg-[#F7F6F3]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-12 grid grid-cols-1 sm:grid-cols-3 items-center gap-6">
          <Link
            to={`/services/${prevService.slug}`}
            state={{ from: stateFrom || 'home' }}
            className="group flex flex-col items-start gap-1 text-left"
          >
            <span className="text-xs text-[#757B75] inline-flex items-center gap-1">
              <ArrowLeft className="h-3.5 w-3.5" />
              Previous service
            </span>
            <span className="font-display text-lg font-medium text-[#1B201E] group-hover:underline">
              {prevService.title}
            </span>
          </Link>

          <div className="flex justify-start sm:justify-center">
            <Link
              to={backTarget}
              state={backState}
              className="inline-flex items-center gap-2 rounded-full border border-[#D4CFC4] bg-[#FFFFFF] px-6 py-3 text-xs font-medium text-[#1B201E] hover:border-[#1B201E] transition-colors whitespace-nowrap"
            >
              Back to Services Wheel
            </Link>
          </div>

          <Link
            to={`/services/${nextService.slug}`}
            state={{ from: stateFrom || 'home' }}
            className="group flex flex-col items-start sm:items-end gap-1 sm:text-right"
          >
            <span className="text-xs text-[#757B75] inline-flex items-center gap-1">
              Next service
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <span className="font-display text-lg font-medium text-[#1B201E] group-hover:underline">
              {nextService.title}
            </span>
          </Link>
        </div>
      </section>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </motion.div>
  );
}
