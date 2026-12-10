import React from 'react';
import { Calendar, Globe, MapPin, CheckCircle2 } from 'lucide-react';
import { EXPERIENCE_TIMELINE, PORTFOLIO_OWNER } from '../data/portfolioConfig';

export const ExperienceTimelineSection: React.FC = () => {
  return (
    <section
      id="experience-timeline"
      className="w-full py-14 sm:py-16 bg-[var(--bg-elevated)] border-b border-[var(--border)]"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Working Style & Operational Profile */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider block mb-1.5">
                Career Chronology
              </span>
              <h2
                className="text-2xl sm:text-3xl font-heading font-bold text-[var(--text)] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Experience Timeline &amp; Working Style
              </h2>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Clear communication, documented procedures, and fast remote execution. Every task is handled with full transparency from initial triage to verified sign-off.
            </p>

            <div className="p-5 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[var(--gold)] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[var(--text)] block">Location &amp; Base</span>
                  <span className="text-[var(--text-secondary)]">{PORTFOLIO_OWNER.location}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-[var(--gold)] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[var(--text)] block">Time Zone Coverage</span>
                  <span className="text-[var(--text-secondary)]">{PORTFOLIO_OWNER.timezone}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Globe className="w-4 h-4 text-[var(--gold)] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[var(--text)] block">Languages</span>
                  <span className="text-[var(--text-secondary)]">{PORTFOLIO_OWNER.languagesSummary}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Chronological Timeline Entries */}
          <div className="lg:col-span-8 divide-y divide-[var(--border)] rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] overflow-hidden">
            {EXPERIENCE_TIMELINE.map((item) => (
              <article key={item.period} className="p-6 sm:p-7 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--gold)] tabular-nums">
                    {item.period}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {item.organization}
                  </span>
                </div>
                <h3 className="text-lg font-heading font-bold text-[var(--text)]">{item.role}</h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {item.summary}
                </p>
                <ul className="pt-1 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {item.highlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--gold)] shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
