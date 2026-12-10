import React from 'react';
import { ArrowRight, ExternalLink, FlaskConical } from 'lucide-react';
import { Container } from '../components/Container';
import { LabUpdateEntry } from '../data/portfolioConfig';
import { isWithinLastDays } from '../hooks/useLabUpdates';
import { sanitizeSafeHref } from '../utils/inputSanitization';

interface WhatsNewLabStripProps {
  updates: LabUpdateEntry[];
  loading?: boolean;
}

export const WhatsNewLabStrip: React.FC<WhatsNewLabStripProps> = ({ updates, loading }) => {
  const topThree = (updates || []).slice(0, 3);

  return (
    <section
      id="whats-new-lab"
      aria-label="What is new in Lab"
      className="w-full py-16 sm:py-24 lg:py-32 bg-[var(--bg)] border-b border-[var(--border)] scroll-mt-16 lg:scroll-mt-[72px]"
    >
      <Container>
        {/* Centered Header Block */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
          <span className="text-xs font-mono text-[var(--gold)] font-semibold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-2">
            <FlaskConical className="w-4 h-4 shrink-0" />
            <span>Lab · Recent Releases &amp; Inventions</span>
          </span>
          <h2 className="font-heading font-bold text-[var(--text)] tracking-tight">
            What&rsquo;s New
          </h2>
          <div>
            <a
              href="/updates"
              className="inline-flex items-center justify-center gap-2 text-sm font-mono font-semibold text-[var(--gold)] hover:underline whitespace-nowrap min-h-[44px] px-2"
            >
              <span>View all Lab updates &amp; subscribe</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </div>

        {/* 3 Equal-Height Cards on Desktop, 1 Column on Mobile */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch">
          {loading && topThree.length === 0 ? (
            <div className="md:col-span-3 p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] text-sm font-mono text-[var(--text-muted)] text-center">
              Loading recent Lab releases...
            </div>
          ) : (
            topThree.map((item) => {
              const isLatest = isWithinLastDays(item.date || item.createdAt, 30);
              const safeLink = item.link ? sanitizeSafeHref(item.link) : '';
              return (
                <article
                  key={item.id}
                  className="p-5 sm:p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] flex flex-col gap-4 transition-colors min-w-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="px-2.5 py-1 rounded-full bg-[var(--gold-tint)] text-[var(--gold)] font-semibold uppercase tracking-[0.08em]">
                      {item.category}
                    </span>
                    <div className="flex items-center gap-2">
                      {isLatest && (
                        <span className="text-[var(--success-text)] font-bold uppercase tracking-[0.08em]">
                          Latest
                        </span>
                      )}
                      <time dateTime={item.date} className="text-[var(--text-muted)]">
                        {item.date}
                      </time>
                    </div>
                  </div>

                  <div className="space-y-3 min-w-0">
                    <h3 className="font-heading font-bold text-[var(--text)] leading-[1.3] line-clamp-2">
                      {item.title}
                    </h3>

                    <p className="text-base text-[var(--text-secondary)] leading-[1.65] line-clamp-3">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-auto pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="px-2.5 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[var(--text-muted)]">
                      {item.status}
                    </span>
                    {safeLink ? (
                      <a
                        href={safeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[var(--gold)] hover:underline font-semibold min-h-[44px] whitespace-nowrap"
                      >
                        <span>Explore</span>
                        <ExternalLink className="w-4 h-4 shrink-0" />
                      </a>
                    ) : (
                      <a
                        href="/updates"
                        className="inline-flex items-center gap-1.5 text-[var(--gold)] hover:underline font-semibold min-h-[44px] whitespace-nowrap"
                      >
                        <span>Read in Lab</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </Container>
    </section>
  );
};
