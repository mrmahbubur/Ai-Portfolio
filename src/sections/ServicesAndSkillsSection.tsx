import React from 'react';
import { Briefcase, Clock, Check, Wrench, ArrowRight, FileText, Mail, Globe } from 'lucide-react';
import { Container } from '../components/Container';
import { EXECUTIVE_SERVICES, GROUPED_SKILLS } from '../data/portfolioConfig';

interface ServicesAndSkillsSectionProps {
  onSectionClick?: (key: string) => void;
}

const SERVICE_ICONS = [Briefcase, FileText, Mail, Globe];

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
      className="w-full py-16 sm:py-24 lg:py-32 bg-[var(--bg)] border-b border-[var(--border)] scroll-mt-16 lg:scroll-mt-[72px]"
    >
      <Container className="space-y-16 lg:space-y-24">
        {/* Structured Deliverables Services Grid */}
        <div>
          {/* Centered Header Block */}
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
            <span className="text-xs font-mono text-[var(--gold)] font-semibold uppercase tracking-[0.08em] block">
              Executive Services · Remote Delivery
            </span>
            <h2 className="font-heading font-bold text-[var(--text)] tracking-tight">
              How I Help Teams &amp; Founders
            </h2>
            <div className="pt-1">
              <a
                href="/services"
                className="inline-flex items-center justify-center gap-2 text-sm font-mono font-semibold text-[var(--gold)] hover:underline whitespace-nowrap min-h-[44px] px-2"
              >
                <span>Inspect full service specifications</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>

          {/* Equal-Height Service Cards: 1 mobile, 2 tablet, 3 at 1024px, 4 at 1280px+ */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 items-stretch">
            {EXECUTIVE_SERVICES.map((svc, idx) => {
              const IconComp = SERVICE_ICONS[idx % SERVICE_ICONS.length];
              return (
                <article
                  key={svc.id}
                  className="p-5 sm:p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] flex flex-col gap-4 transition-colors min-w-0"
                >
                  {/* Top-left 48px rounded icon tile */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--gold)] flex items-center justify-center shrink-0">
                      <IconComp className="w-6 h-6" />
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--text-muted)] pt-1">
                      <Clock className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
                      <span>{svc.turnaround}</span>
                    </span>
                  </div>

                  {/* Title & 2-3 line Summary */}
                  <div className="space-y-3 min-w-0">
                    <span className="text-xs font-mono text-[var(--gold)] font-semibold uppercase tracking-[0.08em] block">
                      0{idx + 1} · {svc.category}
                    </span>
                    <h3 className="font-heading font-bold text-[var(--text)] leading-[1.3]">
                      {svc.title}
                    </h3>
                    <p className="text-base text-[var(--text-secondary)] leading-[1.65] line-clamp-3">
                      {svc.summary}
                    </p>
                  </div>

                  {/* 3 Deliverables */}
                  <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                    {svc.deliverables.map((del) => (
                      <li key={del} className="flex items-start gap-2 min-w-0">
                        <Check className="w-4 h-4 text-[var(--gold)] shrink-0 mt-1" />
                        <span className="min-w-0">{del}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Pinned Bottom Link */}
                  <div className="mt-auto pt-4 border-t border-[var(--border-subtle)]">
                    <a
                      href="/services"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold)] hover:underline whitespace-nowrap min-h-[44px]"
                    >
                      <span>Learn more</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Grouped Skills & Tools (3 columns on desktop, wrapped chips with 8px gap, zero bars) */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
            <span className="text-xs font-mono text-[var(--gold)] font-semibold uppercase tracking-[0.08em] block">
              Verified Stack &amp; Proficiency
            </span>
            <h2 className="font-heading font-bold text-[var(--text)] tracking-tight">
              Technical Capabilities &amp; Daily Tools
            </h2>
            <p className="text-sm font-mono text-[var(--text-muted)] inline-flex items-center justify-center gap-2">
              <Wrench className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <span>Grouped by practical specialization</span>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch">
            {GROUPED_SKILLS.map((group, idx) => (
              <div
                key={group.category}
                className={`p-5 sm:p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4 min-w-0 flex flex-col ${
                  idx === GROUPED_SKILLS.length - 1 && GROUPED_SKILLS.length % 3 === 1
                    ? 'lg:col-span-3'
                    : ''
                }`}
              >
                <h3 className="font-heading font-bold text-[var(--text)] pb-3 border-b border-[var(--border-subtle)]">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item.name}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border ${
                        item.level === 'Expert'
                          ? 'bg-[var(--gold-tint)] border-[var(--border-strong)] text-[var(--text)]'
                          : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <span className="font-medium">{item.name}</span>
                      <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                      <span
                        className={`font-mono text-[11px] uppercase tracking-[0.06em] ${
                          item.level === 'Expert'
                            ? 'text-[var(--gold)] font-semibold'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {item.level}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
};
