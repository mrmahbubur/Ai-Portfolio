import React from 'react';
import { Briefcase, Clock, Check, Wrench } from 'lucide-react';
import { EXECUTIVE_SERVICES, GROUPED_SKILLS } from '../data/portfolioConfig';

interface ServicesAndSkillsSectionProps {
  onSectionClick?: (key: string) => void;
}

export const ServicesAndSkillsSection: React.FC<ServicesAndSkillsSectionProps> = ({
  onSectionClick,
}) => {
  return (
    <section
      id="services-capabilities"
      data-explain="services"
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('a, button')) {
          onSectionClick?.('services');
        }
      }}
      className="w-full py-14 sm:py-16 bg-[var(--bg)] border-b border-[var(--border)]"
    >
      <div className="editorial-container space-y-12">
        {/* Structured Deliverables Services Grid */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--border)]">
            <div>
              <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider block mb-1.5">
                Executive Services · Remote Delivery
              </span>
              <h2
                className="text-2xl sm:text-3xl font-heading font-bold text-[var(--text)] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                How I Help Teams &amp; Founders
              </h2>
            </div>
            <a
              href="/services"
              className="text-xs font-mono font-semibold text-[var(--gold)] hover:underline whitespace-nowrap"
            >
              Inspect full service specifications →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {EXECUTIVE_SERVICES.map((svc, idx) => (
              <article
                key={svc.id}
                className="p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                    <span className="text-[var(--gold)] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 shrink-0" />
                      <span>0{idx + 1} · {svc.category}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[var(--gold)]" />
                      <span>{svc.turnaround}</span>
                    </span>
                  </div>
                  <h3 className="text-lg font-heading font-bold text-[var(--text)]">
                    {svc.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {svc.summary}
                  </p>
                </div>

                <ul className="pt-3 border-t border-[var(--border-subtle)] space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {svc.deliverables.map((del) => (
                    <li key={del} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--gold)] shrink-0 mt-0.5" />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* Grouped Skills & Tools With Explicit Level Tags (Zero Progress Bars) */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--border)]">
            <div>
              <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider block mb-1.5">
                Verified Stack &amp; Proficiency
              </span>
              <h2 className="text-xl sm:text-2xl font-heading font-bold text-[var(--text)] tracking-tight">
                Technical Capabilities &amp; Daily Tools
              </h2>
            </div>
            <span className="text-xs font-mono text-[var(--text-muted)] inline-flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-[var(--gold)]" />
              <span>Grouped by practical specialization</span>
            </span>
          </div>

          <div className="rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[var(--border)] overflow-hidden">
            {GROUPED_SKILLS.map((group) => (
              <div key={group.category} className="p-6 space-y-4">
                <h3 className="text-sm font-heading font-bold text-[var(--text)] pb-2.5 border-b border-[var(--border-subtle)]">
                  {group.category}
                </h3>
                <ul className="space-y-3">
                  {group.items.map((item) => (
                    <li
                      key={item.name}
                      className="flex items-baseline justify-between gap-2 text-xs"
                    >
                      <span className="text-[var(--text)] font-medium">{item.name}</span>
                      <span
                        className={`font-mono text-[10.5px] uppercase tracking-wider shrink-0 ${
                          item.level === 'Expert'
                            ? 'text-[var(--gold)] font-semibold'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {item.level}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
