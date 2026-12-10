import React from 'react';
import { Globe } from 'lucide-react';
import { Container } from '../components/Container';
import {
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
  return (
    <section
      id="trust-strip"
      aria-label="Trusted Platforms and Availability"
      className="w-full py-12 sm:py-16 bg-[var(--panel)] border-b border-[var(--border)]"
    >
      <Container className="space-y-6">
        <p className="text-xs font-mono font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] text-center">
          Trusted on
        </p>

        {/* Horizontal row on desktop (6 equal columns), wraps cleanly to 2 rows of 3 on mobile */}
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 items-stretch">
          {TRUST_NETWORKS.map((item) => {
            const inner = (
              <div className="h-full min-w-0 px-3 py-3 rounded-xl flex flex-col items-center justify-center text-center gap-1 grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-200 border border-[var(--border-subtle)] hover:border-[var(--border)] bg-[var(--bg)]/45">
                <div className="flex items-center justify-center gap-1.5 min-w-0 max-w-full">
                  <Globe className="w-4 h-4 text-[var(--gold)] shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold text-[var(--text)] truncate">
                    {item.platform}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[var(--gold)] truncate max-w-full">
                  {item.metric}
                </span>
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
                {inner}
              </a>
            ) : (
              <div key={item.platform} className="min-w-0 flex" title={item.detail}>
                {inner}
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-[var(--text-secondary)]">
          <span className="min-w-0">
            <strong className="text-[var(--text)]">Status:</strong> {settings.availabilityText}
          </span>
          <span className="text-[var(--text-muted)] min-w-0">
            {PORTFOLIO_OWNER.location} · {PORTFOLIO_OWNER.languagesSummary}
          </span>
        </div>
      </Container>
    </section>
  );
};
