import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  PROJECT_CATEGORIES,
  REAL_PROJECTS,
  type ProjectCategory,
  type RealProjectItem,
} from '../data/siteData';
import { ProjectBrowserCard } from '../components/ProjectBrowserCard';
import { ProjectDetailModal } from '../components/ProjectDetailModal';
import { A3Text } from '../components/BrandMark';

/**
 * Editorial Our Past Work page (/projects) preserving all 5 live website deployments
 * and category filtering.
 */
export function ProjectsPage() {
  const [category, setCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<RealProjectItem | null>(null);

  const filtered =
    category === 'All'
      ? REAL_PROJECTS
      : REAL_PROJECTS.filter((item) => item.category === category);

  return (
    <div className="pt-28 pb-24 bg-[#FFFFFF] text-[#1B201E]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-medium text-[#757B75]">
              Our work · Five live deployments
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-tight leading-[1.06] text-[#1B201E]">
              Real websites built &amp; running live.
            </h1>
            <p className="text-base sm:text-lg text-[#545B56] leading-relaxed">
              Browse live homepage previews across restaurants, education, logistics, web studios,
              and emergency assistance. Select any card for details or visit the live site.
            </p>
          </div>
          <p className="text-xs font-mono tabular-nums text-[#757B75] shrink-0">
            Showing {filtered.length} of {REAL_PROJECTS.length}
          </p>
        </div>

        {/* Clean interactive filter bar */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap gap-2 border-b border-[#E6E2DA] pb-6"
        >
          {PROJECT_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#1B201E] text-[#FFFFFF]'
                    : 'border border-[#E6E2DA] bg-[#F7F6F3] text-[#545B56] hover:border-[#ABA69B] hover:text-[#1B201E]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project, idx) => (
            <ProjectBrowserCard
              key={project.id}
              project={project}
              onInspect={setSelectedProject}
              featured={category === 'All' && idx === 3}
            />
          ))}
        </div>

        <div className="editorial-surface-soft rounded-2xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1B201E]">
              Have a website or software project in mind?
            </h2>
            <p className="text-sm text-[#545B56]">
              Tell <A3Text /> Cube Technologies about your idea and we will map out the right
              approach together.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-[#1B201E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-88 transition-opacity shrink-0"
          >
            <span>Start Your Project</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
