import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Globe, X } from 'lucide-react';
import type { RealProjectItem } from '../data/siteData';

interface ProjectDetailModalProps {
  project: RealProjectItem | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B201E]/60 p-4 sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-heading"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#E6E2DA] bg-[#FFFFFF] shadow-xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E6E2DA] bg-[#F7F6F3] px-5 py-3.5">
              <div className="flex items-center gap-2 min-w-0">
                <Globe className="h-4 w-4 text-[#2F5061] shrink-0" />
                <span className="font-mono text-xs text-[#545B56] truncate">
                  {project.url}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project preview"
                className="rounded-full border border-[#D4CFC4] bg-[#FFFFFF] p-1.5 text-[#545B56] hover:text-[#1B201E] hover:border-[#1B201E] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 sm:p-8 space-y-6">
              <div className="overflow-hidden rounded-xl border border-[#E6E2DA] bg-[#EFECE6]">
                <img
                  src={project.screenshot}
                  alt={`Full preview of ${project.name}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-3">
                  <div className="text-xs text-[#757B75]">
                    <span className="font-mono tabular-nums text-[#2F5061] font-medium">
                      Project {project.index}
                    </span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{project.category}</span>
                  </div>
                  <h3
                    id="project-detail-heading"
                    className="font-display text-3xl font-medium text-[#1B201E]"
                  >
                    {project.name}
                  </h3>
                  <p className="text-sm font-medium text-[#545B56]">{project.subtitle}</p>
                  <p className="text-sm sm:text-base leading-relaxed text-[#545B56]">
                    {project.summary}
                  </p>
                </div>

                <div className="lg:col-span-5 rounded-xl border border-[#E6E2DA] bg-[#F7F6F3] p-5 space-y-4">
                  <p className="text-xs font-semibold text-[#1B201E]">Interface highlights</p>
                  <ul className="space-y-2.5">
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#1B201E]">
                        <Check className="h-4 w-4 text-[#3E6259] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1B201E] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-88 transition-opacity"
                  >
                    <span>Visit Live Website</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
