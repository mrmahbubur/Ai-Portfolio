import React from 'react';
import { ExternalLink, Sparkles, Layers, ArrowLeft } from 'lucide-react';
import { Project } from '../types';
import { WebsiteThumbnail } from '../components/WebsiteThumbnail';
import { sanitizeSafeHref } from '../utils/inputSanitization';

interface ProjectDetailPageProps {
  project: Project;
  onSectionClick?: (key: string) => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  project,
  onSectionClick,
}) => {
  const safeUrl = sanitizeSafeHref(project.link) || 'https://gravatar.com/mrxshahin';

  return (
    <article className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-6">
          <WebsiteThumbnail
            url={safeUrl}
            title={project.title}
            badge={project.badge || project.category}
            customImage={project.customThumbnail}
            isUnavailable={
              project.badge === 'UNAVAILABLE' || project.badge === 'IN DEVELOPMENT'
            }
            className="rounded-2xl overflow-hidden border border-[var(--border)] shadow-[var(--shadow-panel)]"
          />
        </div>

        <section className="lg:col-span-6 p-6 sm:p-7 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
          <span className="text-[11px] font-mono text-[var(--gold)] uppercase tracking-wider block font-semibold">
            Case Study · {project.category}
          </span>
          <h2 className="text-xl font-heading font-bold text-[var(--text)]">
            Overview &amp; Problem Solved
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {project.description}
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>
                {project.badge === 'UNAVAILABLE'
                  ? 'External Link (Currently Unavailable)'
                  : project.badge === 'IN DEVELOPMENT'
                  ? 'Preview Project Link (In Development)'
                  : 'Open Live Platform'}
              </span>
              <ExternalLink className="w-4 h-4" />
            </a>

            {onSectionClick && (
              <button
                type="button"
                onClick={() => onSectionClick(project.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-xs sm:text-sm font-medium text-[var(--gold)] cursor-pointer transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Hear Camellia Explain</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Structured Engineering Summary */}
      <section className="rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border)] overflow-hidden">
        <div className="p-6 space-y-2">
          <span className="text-[11px] font-mono text-[var(--gold)] uppercase font-semibold">
            01 · Objective
          </span>
          <h3 className="text-base font-heading font-bold text-[var(--text)]">
            Clear Access &amp; Reliability
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            Eliminates fragmented navigation and delivers fast desktop/mobile load times for {project.category.toLowerCase()} visitors.
          </p>
        </div>

        <div className="p-6 space-y-2">
          <span className="text-[11px] font-mono text-[var(--gold)] uppercase font-semibold">
            02 · Stack &amp; Tools
          </span>
          <h3 className="text-base font-heading font-bold text-[var(--text)]">
            Core Capabilities
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {(project.tags || []).join(', ') || 'Web Architecture, Operational QA'}
          </p>
        </div>

        <div className="p-6 space-y-2">
          <span className="text-[11px] font-mono text-[var(--gold)] uppercase font-semibold">
            03 · Outcome
          </span>
          <h3 className="text-base font-heading font-bold text-[var(--text)]">
            Continuous Maintenance
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            Monitored for clean routing, security hygiene, and up-to-date metadata under M R S Operations.
          </p>
        </div>
      </section>

      <div className="pt-2">
        <a
          href="/platforms"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--gold)] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <Layers className="w-3.5 h-3.5" />
          <span>Back to all Projects &amp; Platforms</span>
        </a>
      </div>
    </article>
  );
};
