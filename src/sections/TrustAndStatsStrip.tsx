import React from 'react';
import { Globe, CheckCircle2 } from 'lucide-react';
import { Container } from '../components/Container';
import {
  DEFAULT_SITE_SETTINGS,
  PORTFOLIO_OWNER,
  SiteSettingsData,
  TRUST_STRIP_ITEMS,
} from '../data/portfolioConfig';

interface TrustAndStatsStripProps {
  settings: SiteSettingsData;
}

const TRUST_NETWORKS = [
  ...TRUST_STRIP_ITEMS,
  {
    platform: 'GitHub Code & Portals',
    metric: '@mrmahbubur',
    detail: 'Web portals & documentation repos',
    href: 'https://github.com/mrmahbubur',
  },
  {
    platform: 'Gravatar Identity Hub',
    metric: '@mrxshahin',
    detail: 'Verified executive profile sync',
    href: 'https://gravatar.com/mrxshahin',
  },
];

export const TrustAndStatsStrip: React.FC<TrustAndStatsStripProps> = ({ settings }) => {
  const s = settings || DEFAULT_SITE_SETTINGS;

  const stats = [
    { value: s.yearsExperience, label: 'Experience' },
    { value: s.tasksCompleted, label: 'Delivered' },
    { value: s.clientSatisfaction, label: 'Client rating' },
    { value: s.responseTime, label: 'Response SLA' },
  ];

  return (
    <section
      id="trust-strip"
      aria-label="Verified Metrics and Trusted Platforms"
      className="reveal-section section-band w-full bg-[var(--surface-2)] border-b border-[var(--line)]"
    >
      <Container className="space-y-8">
        {/* 4 Stats inside ONE bordered surface card (2x2 mobile, 4-in-a-row desktop) */}
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] grid grid-cols-2 lg:grid-cols-4 overflow-hidden">
          {stats.map((stat, idx) => (
            <div
              key={stat.label}
              className={`p-6 text-center min-w-0 border-[var(--line)] ${
                idx % 2 === 0 ? 'border-r' : 'lg:border-r'
              } ${idx >= 2 ? 'border-t lg:border-t-0' : ''} ${
                idx === 3 ? 'lg:border-r-0' : ''
              }`}
            >
              <p className="font-heading font-semibold text-[2.25rem] leading-[1.15] text-[var(--ink)] tabular-nums">
                {stat.value}
              </p>
              <span className="block mt-1 text-[14px] font-medium text-[var(--ink-2)]">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* Trusted on: 1 column list of rows on mobile (full text, zero truncation), 6 across desktop */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="eyebrow">Trusted on</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-stretch">
            {TRUST_NETWORKS.map((item) => {
              const content = (
                <div className="w-full h-full p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--gold)] shadow-[var(--shadow-card)] flex lg:flex-col items-center lg:items-start justify-between lg:justify-center gap-3 lg:gap-1.5 transition-colors min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] text-[var(--gold-text)] flex items-center justify-center shrink-0">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-sm font-semibold text-[var(--ink)] leading-snug">
                        {item.platform}
                      </span>
                      <span className="block text-[13px] font-mono text-[var(--gold-text)] mt-0.5 break-words">
                        {item.metric}
                      </span>
                    </div>
                  </div>
                </div>
              );

              return item.href ? (
                <a
                  key={item.platform}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 min-h-[44px] flex"
                  title={item.detail}
                >
                  {content}
                </a>
              ) : (
                <div key={item.platform} className="min-w-0 flex" title={item.detail}>
                  {content}
                </div>
              );
            })}
          </div>
        </div>

        {/* Status Line */}
        <div className="pt-4 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-[var(--ink-2)]">
          <span className="inline-flex items-start sm:items-center gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5 sm:mt-0" />
            <span className="min-w-0">{s.availabilityText}</span>
          </span>
          <span className="font-medium text-[var(--ink)] shrink-0 sm:text-right">
            {PORTFOLIO_OWNER.location} · {PORTFOLIO_OWNER.languagesSummary}
          </span>
        </div>
      </Container>
    </section>
  );
};
