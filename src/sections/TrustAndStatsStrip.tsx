import React from 'react';
import { Award, CheckCircle2, Clock, Globe, Layers } from 'lucide-react';
import {
  PORTFOLIO_OWNER,
  SiteSettingsData,
  TRUST_STRIP_ITEMS,
} from '../data/portfolioConfig';

interface TrustAndStatsStripProps {
  settings: SiteSettingsData;
}

export const TrustAndStatsStrip: React.FC<TrustAndStatsStripProps> = ({ settings }) => {
  return (
    <section
      aria-label="Key Metrics and Platform Trust"
      className="w-full bg-[var(--panel)] border-b border-[var(--border)]"
    >
      <div className="editorial-container">
        {/* Live Metrics Ledger */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]">
          <div className="py-5 sm:pr-6">
            <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span>Experience</span>
            </span>
            <p className="text-xl sm:text-2xl font-heading font-bold text-[var(--text)] mt-1 tabular-nums">
              {settings.yearsExperience}
            </p>
            <span className="text-xs text-[var(--text-muted)]">Since 2018 · Remote IT &amp; Web</span>
          </div>

          <div className="py-5 sm:px-6">
            <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>Delivered</span>
            </span>
            <p className="text-xl sm:text-2xl font-heading font-bold text-[var(--text)] mt-1 tabular-nums">
              {settings.tasksCompleted}
            </p>
            <span className="text-xs text-[var(--text-muted)]">Tasks, diagnostics &amp; workflows</span>
          </div>

          <div className="py-5 sm:px-6">
            <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Client Rating</span>
            </span>
            <p className="text-xl sm:text-2xl font-heading font-bold text-[var(--text)] mt-1 tabular-nums">
              {settings.clientSatisfaction}
            </p>
            <span className="text-xs text-[var(--text-muted)]">Consistent reliability across teams</span>
          </div>

          <div className="py-5 sm:pl-6">
            <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Response SLA</span>
            </span>
            <p className="text-xl sm:text-2xl font-heading font-bold text-[var(--text)] mt-1 tabular-nums">
              {settings.responseTime}
            </p>
            <span className="text-xs text-[var(--text-muted)]">{PORTFOLIO_OWNER.timezone}</span>
          </div>
        </div>

        {/* Platform Trust Strip */}
        <div className="py-4 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {TRUST_STRIP_ITEMS.map((item) => (
            <div key={item.platform} className="flex items-start gap-2.5">
              <Globe className="w-3.5 h-3.5 text-[var(--gold)] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-semibold text-[var(--text)]">
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--gold)] transition-colors"
                    >
                      {item.platform}
                    </a>
                  ) : (
                    <span>{item.platform}</span>
                  )}
                  <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                  <span className="font-mono text-[var(--gold)]">{item.metric}</span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] truncate">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Live Availability Statement */}
        <div className="py-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--text-secondary)]">
          <span>
            <strong className="text-[var(--text)]">Status:</strong> {settings.availabilityText}
          </span>
          <span className="text-[var(--text-muted)]">
            {PORTFOLIO_OWNER.location} · {PORTFOLIO_OWNER.languagesSummary}
          </span>
        </div>
      </div>
    </section>
  );
};
