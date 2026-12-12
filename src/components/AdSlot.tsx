import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  ExternalLink,
  Globe,
  ShieldCheck,
  Layers,
  Sparkles,
  Volume2,
  ArrowUpRight,
  SlidersHorizontal,
  Pause,
  Play,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Tv,
  Code2,
  FileSpreadsheet,
  X,
} from 'lucide-react';
import {
  SPONSOR_AD_LINKS,
  SPONSOR_CLICK_EVENT,
  SPONSOR_IMPRESSION_EVENT,
  BannerZoneContext,
  SponsorAdLink,
  SponsorCategory,
  fetchLiveSponsors,
  getSponsorsForContext,
  recordSponsorClick,
  recordSponsorImpression,
} from '../data/sponsors';
import { Container } from './Container';

export type AdFormat = '728x90' | '468x60' | '300x250';

interface AdSlotProps {
  format: AdFormat;
  contextZone?: BannerZoneContext;
  sponsorIds?: string[];
  initialIndex?: number;
  autoRotateMs?: number;
  className?: string;
  label?: string;
}

const ANNOUNCEMENT_DISMISSED_KEY = 'mrs_announcement_dismissed';

function useLiveSponsors() {
  const [sponsors, setSponsors] = useState<SponsorAdLink[]>(SPONSOR_AD_LINKS);

  useEffect(() => {
    let cancelled = false;
    fetchLiveSponsors().then((merged) => {
      if (!cancelled && merged && merged.length > 0) {
        setSponsors(merged);
      }
    });

    const handleSync = (event: Event) => {
      const detail = (event as CustomEvent<{ sponsorId?: string; url?: string }>).detail;
      if (!detail) return;
      setSponsors((prev) =>
        prev.map((item) =>
          item.id === detail.sponsorId || item.url === detail.url
            ? {
                ...item,
                clicks: (item.clicks || 0) + 1,
                lastClickedAt: new Date().toISOString(),
              }
            : item
        )
      );
    };

    const handleImpressionSync = (event: Event) => {
      const detail = (event as CustomEvent<{ sponsorId?: string }>).detail;
      if (!detail?.sponsorId) return;
      setSponsors((prev) =>
        prev.map((item) =>
          item.id === detail.sponsorId
            ? {
                ...item,
                impressions: (item.impressions || 0) + 1,
                lastImpressionAt: new Date().toISOString(),
              }
            : item
        )
      );
    };

    window.addEventListener(SPONSOR_CLICK_EVENT, handleSync);
    window.addEventListener(SPONSOR_IMPRESSION_EVENT, handleImpressionSync);
    return () => {
      cancelled = true;
      window.removeEventListener(SPONSOR_CLICK_EVENT, handleSync);
      window.removeEventListener(SPONSOR_IMPRESSION_EVENT, handleImpressionSync);
    };
  }, []);

  return sponsors;
}

function getCategoryIcon(category: SponsorCategory, sizeClass = 'w-5 h-5') {
  switch (category) {
    case 'Cloud & IT':
      return <Cloud className={sizeClass} />;
    case 'Digital Media':
      return <Tv className={sizeClass} />;
    case 'Security & Privacy':
      return <ShieldCheck className={sizeClass} />;
    case 'Developer Tools':
      return <Code2 className={sizeClass} />;
    case 'Web Hosting':
      return <Globe className={sizeClass} />;
    case 'Productivity':
      return <FileSpreadsheet className={sizeClass} />;
    default:
      return <Layers className={sizeClass} />;
  }
}

/**
 * 1. Announcement Bar (36px tall, rotating single sponsor message with subtle fade, dismissible per session)
 */
export const AnnouncementBar: React.FC<{ className?: string }> = ({ className = '' }) => {
  const sponsors = useLiveSponsors();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && sessionStorage.getItem(ANNOUNCEMENT_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isFading, setIsFading] = useState<boolean>(false);

  useEffect(() => {
    if (dismissed || sponsors.length <= 1) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let fadeTimer: ReturnType<typeof setTimeout> | null = null;
    const timer = setInterval(() => {
      setIsFading(true);
      fadeTimer = setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % sponsors.length);
        setIsFading(false);
      }, 200);
    }, 6000);

    return () => {
      clearInterval(timer);
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, [dismissed, sponsors.length]);

  if (dismissed || sponsors.length === 0) return null;

  const current = sponsors[activeIndex % sponsors.length];

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(ANNOUNCEMENT_DISMISSED_KEY, '1');
    } catch {}
  };

  return (
    <div
      role="region"
      aria-label="Live Sponsors Announcement"
      className={`no-speak no-print w-full h-9 bg-[var(--surface-2)] border-b border-[var(--line)] flex items-center text-xs ${className}`}
    >
      <Container className="flex items-center justify-between gap-2 h-full">
        <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
          <Sparkles className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[var(--gold-text)] shrink-0 whitespace-nowrap">
            Live Sponsors:
          </span>
          <a
            href={current.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            data-allow-navigation="true"
            onClick={() =>
              recordSponsorClick(current.id, current.url, {
                format: 'announcement-bar',
                zone: 'top-bar',
              })
            }
            className={`min-w-0 truncate text-[var(--ink)] hover:text-[var(--gold-text)] hover:underline underline-offset-4 transition-opacity duration-200 ${
              isFading ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {current.title}
          </a>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="/disclosure"
            className="text-xs font-semibold text-[var(--gold-text)] hover:underline whitespace-nowrap px-1.5 py-1"
          >
            All {sponsors.length}
          </a>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss sponsor announcement bar"
            className="w-7 h-7 rounded-lg text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface)] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </Container>
    </div>
  );
};

export const InlineSponsorStrip = AnnouncementBar;

/**
 * Legacy-compatible single slim slot (never placed between home sections per redesign rules)
 */
export const AdSlot: React.FC<AdSlotProps> = ({
  format,
  contextZone = 'all',
  sponsorIds,
  initialIndex = 0,
  className = '',
}) => {
  const allSponsors = useLiveSponsors();
  const resolvedZone: BannerZoneContext = contextZone as BannerZoneContext;
  const pool = useMemo(
    () => getSponsorsForContext(allSponsors, resolvedZone, sponsorIds),
    [allSponsors, resolvedZone, sponsorIds]
  );
  const sponsor = pool[initialIndex % Math.max(1, pool.length)] || SPONSOR_AD_LINKS[0];

  useEffect(() => {
    if (sponsor?.id) {
      recordSponsorImpression(sponsor.id, { format, zone: contextZone });
    }
  }, [sponsor?.id, format, contextZone]);

  return (
    <div className={`no-speak no-print w-full ${className}`}>
      <a
        href={sponsor.url}
        target="_blank"
        rel="noopener noreferrer sponsored"
        data-allow-navigation="true"
        onClick={() => recordSponsorClick(sponsor.id, sponsor.url, { format, zone: contextZone })}
        className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--gold)] transition-colors max-h-[96px]"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] text-[var(--gold)] flex items-center justify-center shrink-0">
            {getCategoryIcon(sponsor.category, 'w-4 h-4')}
          </div>
          <div className="min-w-0">
            <span className="text-xs font-semibold text-[var(--gold-text)] block">Sponsored</span>
            <p className="text-sm font-semibold text-[var(--ink)] truncate">{sponsor.title}</p>
          </div>
        </div>
        <ArrowUpRight className="w-4 h-4 text-[var(--gold)] shrink-0" />
      </a>
    </div>
  );
};

export const SponsoredLink: React.FC<{
  className?: string;
  label?: string;
  href?: string;
  sponsorId?: string;
}> = ({
  className = '',
  label = `Sponsored · ${SPONSOR_AD_LINKS[0].title}`,
  href = SPONSOR_AD_LINKS[0].url,
  sponsorId = SPONSOR_AD_LINKS[0].id,
}) => (
  <div className={`no-speak no-print w-full flex justify-center py-2 ${className}`}>
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer sponsored"
      data-allow-navigation="true"
      onClick={() => recordSponsorClick(sponsorId, href, { format: 'sponsored-link', zone: 'cta' })}
      className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-[12px] bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--gold)] text-sm font-semibold text-[var(--gold-text)]"
    >
      <span>{label}</span>
      <ExternalLink className="w-4 h-4 shrink-0" />
    </a>
  </div>
);

interface SponsorShowcaseProps {
  isHighlighted?: boolean;
  onSectionClick?: (key: string) => void;
}

type FilterOption = 'All' | SponsorCategory;
type SortMode = 'curated' | 'popular';

const FILTER_TABS: FilterOption[] = [
  'All',
  'Cloud & IT',
  'Security & Privacy',
  'Developer Tools',
  'Web Hosting',
  'Digital Media',
  'Productivity',
];

/**
 * 16. Partners & Sponsors (ONE single dedicated section on Home, --surface-2 alternating band)
 */
export const SponsorShowcase: React.FC<SponsorShowcaseProps> = ({
  isHighlighted = false,
  onSectionClick,
}) => {
  const sponsors = useLiveSponsors();
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [sortMode, setSortMode] = useState<SortMode>('curated');
  const [spotlightIndex, setSpotlightIndex] = useState<number>(0);
  const [isSpotlightPaused, setIsSpotlightPaused] = useState<boolean>(false);

  useEffect(() => {
    if (isSpotlightPaused || activeFilter !== 'All' || sortMode === 'popular') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const timer = setInterval(() => {
      setSpotlightIndex((prev) => (prev + 2) % sponsors.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [isSpotlightPaused, activeFilter, sortMode, sponsors.length]);

  const handleTrackAndOpen = useCallback((sponsor: SponsorAdLink) => {
    recordSponsorClick(sponsor.id, sponsor.url, {
      format: 'showcase',
      zone: sponsor.category,
    });
  }, []);

  const stepSpotlight = useCallback(
    (delta: number) => {
      setSpotlightIndex((prev) => {
        const total = sponsors.length || 1;
        return (prev + delta + total) % total;
      });
    },
    [sponsors.length]
  );

  const sortedSponsors = useMemo(() => {
    const list = [...sponsors];
    if (sortMode === 'popular') {
      list.sort((a, b) => (b.clicks || 0) - (a.clicks || 0));
    }
    return list;
  }, [sponsors, sortMode]);

  const featuredSponsors = useMemo(() => {
    if (activeFilter !== 'All' || sortMode === 'popular') return [];
    const total = sortedSponsors.length;
    if (total === 0) return [];
    return [
      sortedSponsors[spotlightIndex % total],
      sortedSponsors[(spotlightIndex + 1) % total],
    ].filter(Boolean);
  }, [sortedSponsors, activeFilter, sortMode, spotlightIndex]);

  const directorySponsors = useMemo(() => {
    if (activeFilter === 'All') {
      if (sortMode === 'popular') return sortedSponsors;
      const featuredIds = new Set(featuredSponsors.map((s) => s.id));
      return sortedSponsors.filter((s) => !featuredIds.has(s.id));
    }
    return sortedSponsors.filter((s) => s.category === activeFilter);
  }, [sortedSponsors, activeFilter, sortMode, featuredSponsors]);

  useEffect(() => {
    featuredSponsors.forEach((sp) => {
      if (sp?.id) {
        recordSponsorImpression(sp.id, { format: 'showcase-spotlight', zone: sp.category });
      }
    });
  }, [featuredSponsors]);

  return (
    <section
      id="sponsors"
      data-explain="sponsors"
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('a, button, .no-speak')) {
          onSectionClick?.('sponsors');
        }
      }}
      aria-labelledby="sponsors-section-heading"
      className={`reveal-section no-print w-full section-band bg-[var(--surface-2)] border-t border-[var(--line)] scroll-mt-16 lg:scroll-mt-[72px] ${
        isHighlighted ? 'ring-1 ring-[var(--gold)]/60' : ''
      }`}
    >
      <Container>
        {/* Header & Disclosure */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 pb-6 border-b border-[var(--line)]">
          <div className="space-y-2 min-w-0">
            <span className="eyebrow">Sponsored · Advertising Disclosure</span>
            <h2 id="sponsors-section-heading" className="font-heading text-[var(--ink)]">
              Partners and Sponsors
            </h2>
            <p className="text-base text-[var(--ink-2)]">
              Transparent partner directory supporting open IT guides and live platform infrastructure.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {activeFilter === 'All' && sortMode === 'curated' && (
              <div className="no-speak inline-flex items-center rounded-[12px] bg-[var(--surface)] border border-[var(--line)] p-0.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepSpotlight(-2);
                  }}
                  aria-label="Previous Featured Partners"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[10px] text-[var(--ink-2)] hover:text-[var(--gold-text)] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsSpotlightPaused((p) => !p);
                  }}
                  className="min-h-[44px] px-3 rounded-[10px] text-xs font-semibold text-[var(--gold-text)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isSpotlightPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  <span>{isSpotlightPaused ? 'Paused' : 'Rotating'}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepSpotlight(2);
                  }}
                  aria-label="Next Featured Partners"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[10px] text-[var(--ink-2)] hover:text-[var(--gold-text)] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSortMode((prev) => (prev === 'curated' ? 'popular' : 'curated'));
              }}
              className="no-speak min-h-[44px] px-4 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--gold)] text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <span>{sortMode === 'curated' ? 'Rotating Curated' : 'Most Visited'}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSectionClick?.('sponsors');
              }}
              className="min-h-[44px] px-4 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--gold)] text-xs font-semibold text-[var(--gold-text)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>About Sponsors</span>
            </button>
          </div>
        </div>

        {/* Horizontally Scrollable Filter Chips */}
        <div
          className="no-speak flex items-center gap-2 pb-4 mb-6 overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label="Filter sponsors by category"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab;
            const count =
              tab === 'All'
                ? sponsors.length
                : sponsors.filter((s) => s.category === tab).length;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveFilter(tab);
                }}
                className={`min-h-[44px] px-4 rounded-[12px] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border ${
                  isActive
                    ? 'bg-[var(--gold)] text-[var(--on-gold)] border-[var(--gold)]'
                    : 'bg-[var(--surface)] text-[var(--ink-2)] border-[var(--line)] hover:text-[var(--ink)] hover:border-[var(--gold)]'
                }`}
              >
                {tab === 'All' ? `All Partners (${count})` : `${tab} (${count})`}
              </button>
            );
          })}
        </div>

        {/* 2 Featured Spotlight Cards (1 col mobile, 2 cols desktop, icon tile — NO empty image box, max 240px height) */}
        {featuredSponsors.length > 0 && (
          <div
            onMouseEnter={() => setIsSpotlightPaused(true)}
            onMouseLeave={() => setIsSpotlightPaused(false)}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6"
          >
            {featuredSponsors.map((sponsor) => (
              <a
                key={sponsor.id}
                href={sponsor.url}
                target="_blank"
                rel="noopener noreferrer sponsored"
                data-allow-navigation="true"
                onClick={() => handleTrackAndOpen(sponsor)}
                className="no-speak link-card group flex flex-col justify-between p-6 max-h-[240px]"
              >
                <div className="space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] text-[var(--gold)] flex items-center justify-center shrink-0">
                        {getCategoryIcon(sponsor.category, 'w-5 h-5')}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-semibold text-[var(--gold-text)] block">
                          Sponsored · {sponsor.category}
                        </span>
                        <span className="text-xs font-mono text-[var(--ink-2)]">
                          Partner #{sponsor.indexLabel}
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-[var(--ink-2)] group-hover:text-[var(--gold)] shrink-0" />
                  </div>

                  <h3 className="font-heading text-[var(--ink)] group-hover:text-[var(--gold-text)] leading-snug">
                    {sponsor.title}
                  </h3>
                  <p className="text-sm text-[var(--ink-2)] leading-relaxed line-clamp-2">
                    {sponsor.summary}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-[var(--line)] flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[var(--ink-2)] truncate">
                    {sponsor.benefit}
                    {typeof sponsor.clicks === 'number' && sponsor.clicks > 0
                      ? ` · ${sponsor.clicks} visits`
                      : ''}
                  </span>
                  <span className="font-semibold text-[var(--gold-text)] shrink-0">
                    {sponsor.ctaLabel || 'Explore Partner'} →
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* Remaining Partners as Compact Rows (1 col mobile, 2 tablet, 4 desktop, <= 240px height) */}
        <div
          className={`grid gap-4 ${
            directorySponsors.length <= 2
              ? 'grid-cols-1 sm:grid-cols-2'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {directorySponsors.map((sponsor) => (
            <a
              key={sponsor.id}
              href={sponsor.url}
              target="_blank"
              rel="noopener noreferrer sponsored"
              data-allow-navigation="true"
              onClick={() => handleTrackAndOpen(sponsor)}
              className="no-speak link-card group flex flex-col justify-between p-4 max-h-[240px]"
            >
              <div className="space-y-2.5 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-[10px] bg-[var(--surface-2)] border border-[var(--line)] text-[var(--gold)] flex items-center justify-center shrink-0">
                      {getCategoryIcon(sponsor.category, 'w-4 h-4')}
                    </span>
                    <span className="text-xs font-semibold text-[var(--gold-text)] truncate">
                      {sponsor.category}
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[var(--ink-2)] group-hover:text-[var(--gold)] shrink-0" />
                </div>

                <h3 className="text-base font-heading text-[var(--ink)] group-hover:text-[var(--gold-text)] leading-snug">
                  {sponsor.title}
                </h3>

                <p className="text-sm text-[var(--ink-2)] leading-relaxed line-clamp-2">
                  {sponsor.summary}
                </p>
              </div>

              <div className="pt-2.5 mt-3 border-t border-[var(--line)] flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[var(--ink-2)] truncate">
                  {sponsor.matchedSection}
                  {typeof sponsor.clicks === 'number' && sponsor.clicks > 0
                    ? ` · ${sponsor.clicks}`
                    : ''}
                </span>
                <span className="text-[var(--gold-text)] font-semibold shrink-0">
                  Visit ↗
                </span>
              </div>
            </a>
          ))}
        </div>

        {/* Disclosure Footer Note */}
        <div className="mt-6 pt-4 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--ink-2)]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--gold)] shrink-0" />
            <span>
              Sponsored · All {sponsors.length} partner links use{' '}
              <code className="font-mono text-[var(--ink)]">rel=&quot;sponsored noopener&quot;</code>.
            </span>
          </div>
          <a href="/disclosure" className="text-[var(--gold-text)] font-semibold hover:underline">
            Read Advertising Disclosure →
          </a>
        </div>
      </Container>
    </section>
  );
};
