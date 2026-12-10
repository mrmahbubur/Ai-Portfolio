import React from 'react';
import { ArrowRight, ExternalLink, FlaskConical } from 'lucide-react';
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
      className="w-full py-12 sm:py-14 bg-[var(--bg-elevated)] border-b border-[var(--border)]"
    >
      <div className="editorial-container space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 mb-1">
              <FlaskConical className="w-3.5 h-3.5 shrink-0" />
              <span>Lab · Recent Releases &amp; Inventions</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-[var(--text)] tracking-tight">
              What&rsquo;s New
            </h2>
          </div>

          <a
            href="/updates"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[var(--gold)] hover:underline whitespace-nowrap"
          >
            <span>View all Lab updates &amp; subscribe</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {loading && topThree.length === 0 ? (
            <div className="col-span-3 p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] text-xs font-mono text-[var(--text-muted)]">
              Loading recent Lab releases...
            </div>
          ) : (
            topThree.map((item) => {
              const isLatest = isWithinLastDays(item.date || item.createdAt, 30);
              const safeLink = item.link ? sanitizeSafeHref(item.link) : '';
              return (
                <article
                  key={item.id}
                  className="p-5 rounded-2xl bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                      <span className="text-[var(--gold)] font-semibold uppercase tracking-wider">
                        {item.category}
                      </span>
                      <div className="flex items-center gap-2">
                        {isLatest && (
                          <span className="text-[var(--success-text)] font-bold uppercase tracking-wider">
                            Latest
                          </span>
                        )}
                        <time dateTime={item.date}>{item.date}</time>
                      </div>
                    </div>

                    <h3 className="text-base font-heading font-bold text-[var(--text)] leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-[var(--text-muted)]">{item.status}</span>
                    {safeLink ? (
                      <a
                        href={safeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[var(--gold)] hover:underline font-semibold"
                      >
                        <span>Explore</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <a href="/updates" className="text-[var(--gold)] hover:underline font-semibold">
                        Read in Lab →
                      </a>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
