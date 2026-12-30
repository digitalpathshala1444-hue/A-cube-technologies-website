import { ArrowRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { EDITORIAL_SERVICES } from '../data/editorialServices';
import { EditorialServiceWheel } from '../components/EditorialServiceWheel';
import { WhatsAppIcon } from '../components/WhatsAppIcon';

/**
 * Dedicated Services index (/services) displaying the interactive 6-slice circular wheel
 * followed by the complete editorial directory linking directly to each service page.
 */
export function ServicesPage() {
  const [searchParams] = useSearchParams();
  const initialSelectedSlug = searchParams.get('selected');

  return (
    <div className="pt-24 bg-[#FFFFFF] text-[#1B201E]">
      <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-6 pb-16 flex flex-col items-center">
        <div className="max-w-2xl text-center space-y-3 mb-8 sm:mb-10">
          <p className="text-xs font-medium text-[#757B75]">
            Services · Six core disciplines
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight leading-[1.08] text-[#1B201E]">
            Navigate our services.
          </h1>
          <p className="mx-auto max-w-lg text-sm sm:text-base text-[#545B56] leading-relaxed">
            Click any section on the dial to expand it, then select Explore to open the full
            service page.
          </p>
        </div>

        <EditorialServiceWheel
          initialSlug={initialSelectedSlug}
          returnSource="services"
        />
      </section>

      {/* Complete Editorial Service Directory */}
      <section className="border-t border-[#E6E2DA] bg-[#F7F6F3] py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-12">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-medium text-[#757B75]">Full directory</p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1B201E]">
              All six dedicated service pages
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {EDITORIAL_SERVICES.map((service) => (
              <div
                key={service.slug}
                className="group editorial-surface rounded-2xl overflow-hidden flex flex-col transition-colors hover:border-[#ABA69B]"
              >
                <Link
                  to={`/services/${service.slug}`}
                  state={{ from: 'services' }}
                  className="overflow-hidden bg-[#EFECE6] block"
                >
                  <img
                    src={service.image}
                    alt={service.imageAlt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full aspect-[4/3] object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                </Link>
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <Link
                    to={`/services/${service.slug}`}
                    state={{ from: 'services' }}
                    className="space-y-2.5 block"
                  >
                    <div className="flex items-center gap-2 text-xs text-[#757B75]">
                      <span className="font-mono tabular-nums">{service.index}</span>
                      <span aria-hidden="true">·</span>
                      <span style={{ color: service.color }} className="font-medium">
                        {service.shortTag}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-medium text-[#1B201E]">
                      {service.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#545B56]">
                      {service.summary}
                    </p>
                  </Link>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <Link
                      to={`/services/${service.slug}`}
                      state={{ from: 'services' }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em]"
                      style={{ color: service.color }}
                    >
                      <span>Explore</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                    {service.demoUrl && (
                      <a
                        href={service.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#1B201E] border-b border-[#1B201E]/40 hover:border-[#1B201E] pb-0.5 whitespace-nowrap"
                      >
                        <span>{service.demoLabel ?? 'Try This Demo'}</span>
                      </a>
                    )}
                    {service.catalogueUrl && (
                      <a
                        href={service.catalogueUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#1F7A4C] border-b border-[#1F7A4C]/50 hover:border-[#1F7A4C] pb-0.5 whitespace-nowrap"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>{service.catalogueLabel ?? 'View Our Catalogue'}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
