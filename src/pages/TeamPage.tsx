import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FOUNDERS } from '../data/siteData';
import { A3Text } from '../components/BrandMark';
import { FounderVisual } from '../components/FounderVisual';

/**
 * Editorial Our Team page (/team) presenting the three founders of A³ Cube Technologies.
 */
export function TeamPage() {
  return (
    <div className="pt-28 pb-24 bg-[#FFFFFF] text-[#1B201E]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-14">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-medium text-[#757B75]">Leadership</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-tight leading-[1.08] text-[#1B201E]">
            The minds behind <A3Text />
          </h1>
          <p className="text-base sm:text-lg text-[#545B56] leading-relaxed">
            Meet the founding team guiding <A3Text /> Cube Technologies across websites, mobile
            apps, WhatsApp and Telegram bots, POS billing systems, and custom software.
          </p>
        </div>

        <div className="editorial-hairline" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {FOUNDERS.map((founder, idx) => (
            <article
              key={founder.id}
              className="editorial-surface rounded-2xl p-6 space-y-5"
            >
              <FounderVisual
                variant={founder.variant}
                monogram={founder.monogram}
              />
              <div className="space-y-1.5 px-1">
                <p className="font-mono text-xs tabular-nums text-[#757B75]">
                  0{idx + 1}
                </p>
                <h2 className="font-display text-2xl font-medium text-[#1B201E]">
                  {founder.name}
                </h2>
                <p className="text-sm font-medium text-[#545B56]">
                  {founder.role}
                </p>
                <p className="text-xs text-[#757B75] pt-0.5">
                  <A3Text /> Cube Technologies
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="editorial-surface-soft rounded-2xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#1B201E]">
              Work directly with our founding team.
            </h3>
            <p className="text-sm text-[#545B56]">
              Send us your project brief and we will follow up through your preferred contact
              method.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-[#1B201E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-88 transition-opacity shrink-0"
          >
            <span>Connect With Us</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
