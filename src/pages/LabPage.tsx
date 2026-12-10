import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Mail,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import {
  LabUpdateCategory,
  LabUpdateEntry,
  LabUpdateStatus,
} from '../data/portfolioConfig';
import { isWithinLastDays } from '../hooks/useLabUpdates';
import {
  INPUT_LIMITS,
  isValidEmailAddress,
  sanitizeEmailInput,
  sanitizeSafeHref,
} from '../utils/inputSanitization';

interface LabPageProps {
  updates: LabUpdateEntry[];
  loading: boolean;
  hasFirestoreDocs: boolean;
}

const CATEGORY_FILTERS: Array<'All' | LabUpdateCategory> = [
  'All',
  'Invention',
  'Release',
  'Update',
  'Experiment',
];

const STATUS_FILTERS: Array<'All' | LabUpdateStatus> = [
  'All',
  'Live',
  'In progress',
  'Coming soon',
];

function buildEmailDocId(email: string): string {
  const safe = email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 96);
  return `sub_${safe || Date.now().toString(36)}`;
}

export const LabPage: React.FC<LabPageProps> = ({ updates, loading }) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | LabUpdateCategory>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | LabUpdateStatus>('All');

  const [subEmail, setSubEmail] = useState('');
  const [subStatus, setSubStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [subMessage, setSubMessage] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return (updates || []).filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedStatus !== 'All' && item.status !== selectedStatus) return false;
      return true;
    });
  }, [updates, selectedCategory, selectedStatus]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubMessage(null);
    const cleaned = sanitizeEmailInput(subEmail, INPUT_LIMITS.EMAIL_MAX);
    if (!isValidEmailAddress(cleaned)) {
      setSubStatus('error');
      setSubMessage('Please enter a valid email address.');
      return;
    }

    setSubStatus('submitting');
    try {
      const subscriberId = auth.currentUser?.uid || buildEmailDocId(cleaned);
      const payload: Record<string, unknown> = {
        email: cleaned,
        source: 'lab_updates',
        subscribedAt: new Date().toISOString(),
        receivePlatformUpdates: true,
        receiveBlogUpdates: true,
      };
      if (auth.currentUser?.uid) {
        payload.uid = auth.currentUser.uid;
      }

      // Deterministic ID prevents duplicate anonymous documents in Firestore
      await setDoc(doc(db, 'subscribers', subscriberId), payload).catch(() => {});

      // Also sync with backend mailing registry
      await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleaned,
          receivePlatformUpdates: true,
          receiveBlogUpdates: true,
          siteUrl: window.location.origin,
        }),
      }).catch(() => {});

      setSubStatus('success');
      setSubMessage(`Subscribed ${cleaned} to new Lab inventions & releases.`);
      setSubEmail('');
    } catch {
      setSubStatus('error');
      setSubMessage('Unable to save subscription right now. Please try again.');
    }
  };

  return (
    <article className="space-y-8">
      {/* Intro & Subscribe Strip */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--gold)] font-semibold uppercase tracking-wider">
            <FlaskConical className="w-4 h-4 shrink-0" />
            <span>Lab: New Inventions and Updates</span>
          </div>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            Follow new digital inventions, platform releases, workflow updates, and ongoing experiments maintained by Mahbubur Rahman Shahin. Entries published in the last 30 days are marked <strong>Latest</strong>.
          </p>
        </div>

        <form onSubmit={handleSubscribe} className="lg:col-span-5 space-y-2.5">
          <label
            htmlFor="lab-subscribe-email"
            className="text-xs font-mono font-semibold text-[var(--text)] block"
          >
            Subscribe for Lab Updates
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="lab-subscribe-email"
              type="email"
              required
              value={subEmail}
              onChange={(e) => setSubEmail(e.target.value)}
              placeholder="you@company.com"
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] focus:border-[var(--gold)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30 text-sm text-[var(--text)]"
            />
            <button
              type="submit"
              disabled={subStatus === 'submitting'}
              className="px-4 py-2.5 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              {subStatus === 'submitting' ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Mail className="w-3.5 h-3.5" />
              )}
              <span>Subscribe</span>
            </button>
          </div>
          {subMessage && (
            <p
              className={`text-xs font-mono flex items-center gap-1.5 ${
                subStatus === 'error' ? 'text-[var(--danger-text)]' : 'text-[var(--success-text)]'
              }`}
            >
              {subStatus === 'error' ? (
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{subMessage}</span>
            </p>
          )}
        </form>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter Lab by category">
          {CATEGORY_FILTERS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--gold)] text-[var(--gold-ink)] font-semibold'
                    : 'bg-[var(--panel)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter Lab by status">
          {STATUS_FILTERS.map((st) => {
            const active = selectedStatus === st;
            return (
              <button
                key={st}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedStatus(st)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--panel-raised)] border border-[var(--gold)] text-[var(--gold)] font-semibold'
                    : 'bg-transparent border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Updates Grid */}
      {loading && updates.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] text-center text-xs font-mono text-[var(--text-muted)]">
          Loading Lab inventions and updates...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] text-center space-y-2">
          <p className="text-sm font-medium text-[var(--text)]">
            No Lab items match the selected filter combination.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedStatus('All');
            }}
            className="text-xs font-mono text-[var(--gold)] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const isLatest = isWithinLastDays(item.date || item.createdAt, 30);
            const safeLink = item.link ? sanitizeSafeHref(item.link) : '';
            const safeImage = item.imageUrl ? sanitizeSafeHref(item.imageUrl) : '';

            return (
              <article
                key={item.id}
                className="p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-3">
                  {safeImage && (
                    <div className="aspect-video w-full rounded-xl overflow-hidden bg-[var(--bg)] border border-[var(--border)]">
                      <img
                        src={safeImage}
                        alt={item.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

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

                  <h2 className="text-lg font-heading font-bold text-[var(--text)] leading-snug">
                    {item.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[var(--text-muted)]">{item.status}</span>
                  {safeLink && (
                    <a
                      href={safeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--gold)] hover:underline font-semibold"
                    >
                      <span>Open Release</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </article>
  );
};
