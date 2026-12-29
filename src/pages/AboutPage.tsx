import { ArrowRight, Compass, Cpu, Eye, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { A3Text, BrandLogo } from '../components/BrandMark';

const PILLARS = [
  {
    index: '01',
    title: 'Who We Are',
    icon: Layers,
    color: '#2F5061',
    body: 'A³ Cube Technologies is a technology-driven company focused on building practical digital solutions through websites, mobile applications, messaging automation, POS and billing software, and modern electronics.',
  },
  {
    index: '02',
    title: 'Our Mission',
    icon: Compass,
    color: '#3E6259',
    body: 'Our mission is to transform ideas into calm, dependable digital tools that serve real people.',
  },
  {
    index: '03',
    title: 'Our Vision',
    icon: Eye,
    color: '#5E4D6B',
    body: 'Our vision is to engineer a smarter, clearer, and more connected digital future.',
  },
  {
    index: '04',
    title: 'Our Philosophy',
    icon: Cpu,
    color: '#8F6A3B',
    body: 'We combine disciplined engineering, clean editorial design, and straightforward automation so every system stays reliable, fast, and easy to maintain.',
  },
] as const;

/**
 * Editorial About Us page (/about) preserving factual company statements.
 */
export function AboutPage() {
  return (
    <div className="pt-28 pb-24 bg-[#FFFFFF] text-[#1B201E]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-8 space-y-5">
            <p className="text-xs font-medium text-[#757B75]">
              About <A3Text /> Cube Technologies
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-tight leading-[1.06] text-[#1B201E]">
              More than technology.
              <br />
              Built with care and clarity.
            </h1>
            <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[#545B56]">
              <A3Text /> Cube Technologies is a technology-driven company focused on building
              innovative digital solutions through software development, artificial intelligence,
              automation, web technologies, and modern electronics.
            </p>
          </div>

          <div className="lg:col-span-4 flex justify-center lg:justify-end">
            <div className="editorial-surface-soft rounded-2xl p-10 flex flex-col items-center gap-4 w-full max-w-xs">
              <BrandLogo size="md" className="h-24 w-auto" />
              <div className="text-center">
                <p className="font-display text-base font-medium text-[#1B201E]">
                  <A3Text /> Cube Technologies
                </p>
                <p className="mt-1 text-xs text-[#757B75]">
                  Engineering the Digital Future.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="editorial-hairline" />

        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="editorial-surface rounded-2xl p-8 sm:p-10 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6E2DA] bg-[#F7F6F3]"
                    style={{ color: pillar.color }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#757B75]">
                    {pillar.index}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-medium text-[#1B201E]">
                  {pillar.title}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#545B56]">
                  {pillar.body.startsWith('A³') ? (
                    <>
                      <A3Text />
                      {pillar.body.slice(2)}
                    </>
                  ) : (
                    pillar.body
                  )}
                </p>
              </article>
            );
          })}
        </section>

        <div className="editorial-surface-soft rounded-2xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#1B201E]">
              Explore what we build.
            </h3>
            <p className="text-sm text-[#545B56]">
              Browse our six core services on the interactive wheel or inspect real websites we
              have delivered.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-full bg-[#1B201E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-88 transition-opacity"
            >
              <span>Our Services</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-full border border-[#D4CFC4] bg-[#FFFFFF] px-6 py-3.5 text-xs font-medium text-[#1B201E] hover:border-[#1B201E] transition-colors"
            >
              Our Work
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
