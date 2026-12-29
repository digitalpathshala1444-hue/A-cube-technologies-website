import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Eye, Globe } from 'lucide-react';
import type { RealProjectItem } from '../data/siteData';

interface ProjectBrowserCardProps {
  project: RealProjectItem;
  onInspect: (project: RealProjectItem) => void;
  featured?: boolean;
}

/**
 * Clean editorial browser-framed portfolio card showcasing each real live website
 * built by A³ Cube Technologies.
 */
export function ProjectBrowserCard({
  project,
  onInspect,
  featured = false,
}: ProjectBrowserCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <motion.article
      layout
      initial={{ opacity: 1, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`group editorial-surface rounded-2xl overflow-hidden flex flex-col transition-colors hover:border-[#ABA69B] ${
        featured ? 'lg:col-span-2' : ''
      }`}
    >
      {/* Subtle light browser bar */}
      <div className="flex items-center justify-between gap-4 border-b border-[#E6E2DA] bg-[#F7F6F3] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#D8D3C9]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#D8D3C9]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#D8D3C9]" />
        </div>
        <div className="flex items-center gap-1.5 rounded-md border border-[#E6E2DA] bg-[#FFFFFF] px-3 py-1 text-[11px] font-mono text-[#545B56] truncate max-w-[70%]">
          <Globe className="h-3 w-3 shrink-0 text-[#2F5061]" />
          <span className="truncate">{project.displayUrl}</span>
        </div>
        <span className="text-[11px] font-mono tabular-nums text-[#757B75]">
          {project.index}
        </span>
      </div>

      {/* Screenshot Preview */}
      <button
        type="button"
        onClick={() => onInspect(project)}
        className="relative w-full aspect-[16/10] overflow-hidden bg-[#EFECE6] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2F5061]"
        aria-label={`Inspect ${project.name} preview`}
      >
        {!imageError ? (
          <img
            src={project.screenshot}
            alt={`Live website homepage preview of ${project.name}`}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#EFECE6] p-6 text-center">
            <Globe className="h-8 w-8 text-[#545B56] mb-3" />
            <p className="font-display text-lg font-medium text-[#1B201E]">{project.name}</p>
            <p className="mt-1 text-xs font-mono text-[#757B75]">{project.displayUrl}</p>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B201E]/75 via-[#1B201E]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-250 flex items-end justify-between p-5">
          <div>
            <p className="text-xs font-medium text-white/85">{project.category}</p>
            <p className="font-display text-xl font-medium text-white">{project.name}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#1B201E]">
            <Eye className="h-3.5 w-3.5" />
            Preview
          </span>
        </div>
      </button>

      {/* Clean editorial details */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#757B75]">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.subtitle}</span>
          </div>
          <h3 className="mt-2 font-display text-2xl font-medium text-[#1B201E]">
            {project.name}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#545B56]">
            {project.summary}
          </p>
        </div>

        <div className="pt-4 border-t border-[#E6E2DA] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onInspect(project)}
            className="text-xs font-medium text-[#545B56] hover:text-[#1B201E] transition-colors cursor-pointer"
          >
            View details
          </button>

          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1B201E] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-opacity hover:opacity-88 whitespace-nowrap"
          >
            <span>Visit Website</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </motion.article>
  );
}
