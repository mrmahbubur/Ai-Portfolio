import React from 'react';
import { Calendar, Globe, MapPin, CheckCircle2 } from 'lucide-react';
import { Container } from '../components/Container';
import { EXPERIENCE_TIMELINE, PORTFOLIO_OWNER } from '../data/portfolioConfig';

export const ExperienceTimelineSection: React.FC = () => {
  return (
    <section
      id="experience-timeline"
      className="w-full py-16 sm:py-24 lg:py-32 bg-[var(--bg-elevated)] border-b border-[var(--border)] scroll-mt-16 lg:scroll-mt-[72px]"
    >
      <Container>
        {/* Centered Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
          <span className="text-xs font-mono text-[var(--gold)] font-semibold uppercase tracking-[0.08em] block">
            Career Chronology
          </span>
          <h2 className="font-heading font-bold text-[var(--text)] tracking-tight">
            Experience Timeline &amp; Working Style
          </h2>
          <p className="text-base text-[var(--text-secondary)] leading-[1.65] max-w-prose mx-auto">
            Clear communication, documented procedures, and fast remote execution. Every task is handled with full transparency from initial triage to verified sign-off.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <span>{PORTFOLIO_OWNER.location}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <span>{PORTFOLIO_OWNER.timezone}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <span>{PORTFOLIO_OWNER.languagesSummary}</span>
            </span>
          </div>
        </div>

        {/* Left Vertical Rail + Fixed 160px Date Column + Right Content Card */}
        <div className="relative max-w-[960px] mx-auto">
          <div
            aria-hidden="true"
            className="absolute left-[7px] top-3 bottom-3 w-px bg-[var(--border)]"
          />

          <div className="space-y-8">
            {EXPERIENCE_TIMELINE.map((item) => (
              <article
                key={item.period}
                className="relative pl-8 sm:pl-10 flex flex-col md:flex-row md:items-start gap-3 md:gap-6 min-w-0"
              >
                {/* Timeline Node Dot */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full bg-[var(--panel)] border-2 border-[var(--gold)]"
                />

                {/* Fixed 160px Date Column on Desktop; Stacked Above Card on Mobile */}
                <div className="md:w-[160px] shrink-0 pt-0.5">
                  <span className="font-mono text-xs sm:text-sm font-semibold text-[var(--gold)] tabular-nums block">
                    {item.period}
                  </span>
                  <span className="font-mono text-xs text-[var(--text-muted)] block mt-1">
                    {item.organization}
                  </span>
                </div>

                {/* Timeline Card */}
                <div className="flex-1 min-w-0 p-5 sm:p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
                  <h3 className="font-heading font-bold text-[var(--text)] leading-[1.3]">
                    {item.role}
                  </h3>
                  <p className="text-base text-[var(--text-secondary)] leading-[1.65] max-w-prose">
                    {item.summary}
                  </p>
                  <ul className="pt-3 border-t border-[var(--border-subtle)] space-y-2 text-sm text-[var(--text-secondary)]">
                    {item.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2.5 min-w-0">
                        <CheckCircle2 className="w-4 h-4 text-[var(--gold)] shrink-0 mt-1" />
                        <span className="min-w-0">{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
};
