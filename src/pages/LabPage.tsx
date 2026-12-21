import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Mail,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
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
      const subDocRef = doc(db, 'subscribers', subscriberId);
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

      let firestoreSaved = false;
      try {
        if (auth.currentUser?.uid) {
          const existingSnap = await getDoc(subDocRef);
          if (existingSnap.exists()) {
            await updateDoc(subDocRef, {
              receivePlatformUpdates: true,
              receiveBlogUpdates: true,
            });
          } else {
            await setDoc(subDocRef, payload);
          }
        } else {
          await setDoc(subDocRef, payload);
        }
        firestoreSaved = true;
      } catch {}

      let serverSaved = false;
      let serverError: string | null = null;
      const serverRes = await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleaned,
          receivePlatformUpdates: true,
          receiveBlogUpdates: true,
          siteUrl: window.location.origin,
        }),
      }).catch(() => null);

      if (serverRes) {
        const data = await serverRes.json().catch(() => null);
        if (serverRes.ok && data?.success) {
          serverSaved = true;
        } else if (typeof data?.error === 'string' && data.error.trim()) {
          serverError = data.error.trim();
        }
      }

      if (!serverSaved && !firestoreSaved) {
        setSubStatus('error');
        setSubMessage(serverError || 'Unable to save subscription right now. Please try again.');
        return;
      }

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
      <div className="p-5 sm:p-6 lg:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        <div className="lg:col-span-7 space-y-3 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--gold-text)]">
            <FlaskConical className="w-4 h-4 shrink-0" />
            <span>Lab: New Inventions and Updates</span>
          </div>
          <p className="text-base text-[var(--text-secondary)] leading-[1.65] max-w-prose">
            Follow new digital inventions, platform releases, workflow updates, and ongoing experiments maintained by Mahbubur Rahman Shahin. Entries published in the last 30 days are marked <strong>Latest</strong>.
          </p>
        </div>

        <form onSubmit={handleSubscribe} className="lg:col-span-5 space-y-3 min-w-0">
          <label
            htmlFor="lab-subscribe-email"
            className="text-sm font-semibold text-[var(--text)] block"
          >
            Subscribe for Lab Updates
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="lab-subscribe-email"
              type="email"
              required
              value={subEmail}
              onChange={(e) => setSubEmail(e.target.value)}
              placeholder="you@company.com"
              className="flex-1 min-w-0 h-12 px-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] focus:border-[var(--gold)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30 text-base text-[var(--text)]"
            />
            <button
              type="submit"
              disabled={subStatus === 'submitting'}
              className="h-12 px-6 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors w-full sm:w-auto"
            >
              {subStatus === 'submitting' ? (
                <RefreshCw className="w-5 h-5 animate-spin shrink-0" />
              ) : (
                <Mail className="w-5 h-5 shrink-0" />
              )}
              <span>Subscribe</span>
            </button>
          </div>
          {subMessage && (
            <p
              className={`text-xs font-mono flex items-center gap-2 ${
                subStatus === 'error' ? 'text-[var(--danger-text)]' : 'text-[var(--success-text)]'
              }`}
            >
              {subStatus === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{subMessage}</span>
            </p>
          )}
        </form>
      </div>

      {/* Sticky Filter Bar Under Sticky Header */}
      <div className="sticky top-16 lg:top-[72px] z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 py-3 bg-[var(--bg)]/95 backdrop-blur-md border-y border-[var(--border)] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0"
          role="tablist"
          aria-label="Filter Lab by category"
        >
          {CATEGORY_FILTERS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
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

        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label="Filter Lab by status"
        >
          {STATUS_FILTERS.map((st) => {
            const active = selectedStatus === st;
            return (
              <button
                key={st}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedStatus(st)}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--panel-raised)] border border-[var(--gold)] text-[var(--gold)] font-semibold'
                    : 'bg-[var(--panel)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Vertical Timeline Feed (Date & status on left, content card on right) */}
      {loading && updates.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] text-center text-sm font-mono text-[var(--text-muted)]">
          Loading Lab inventions and updates...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] text-center space-y-3">
          <p className="text-base font-medium text-[var(--text)]">
            No Lab items match the selected filter combination.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedStatus('All');
            }}
            className="min-h-[44px] px-5 rounded-xl bg-[var(--gold)] text-[var(--gold-ink)] text-sm font-semibold cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="relative max-w-[960px] mx-auto">
          <div
            aria-hidden="true"
            className="absolute left-[7px] top-3 bottom-3 w-px bg-[var(--border)]"
          />

          <div className="space-y-8">
            {filtered.map((item) => {
              const isLatest = isWithinLastDays(item.date || item.createdAt, 30);
              const safeLink = item.link ? sanitizeSafeHref(item.link) : '';
              const safeImage = item.imageUrl ? sanitizeSafeHref(item.imageUrl) : '';

              return (
                <article
                  key={item.id}
                  className="relative pl-8 sm:pl-10 flex flex-col md:flex-row md:items-start gap-3 md:gap-6 min-w-0"
                >
                  {/* Node Dot */}
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full bg-[var(--panel)] border-2 border-[var(--gold)]"
                  />

                  {/* Left Column (Desktop 180px): Date + Status + Category */}
                  <div className="md:w-[180px] shrink-0 space-y-2 pt-0.5">
                    <div className="flex flex-wrap md:flex-col items-center md:items-start gap-2">
                      <time
                        dateTime={item.date}
                        className="font-mono text-xs sm:text-sm font-semibold text-[var(--text)] tabular-nums whitespace-nowrap"
                      >
                        {item.date}
                      </time>
                      {isLatest && (
                        <span className="text-xs font-semibold text-[var(--success-text)]">
                          Latest
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="px-2.5 py-1 rounded-full bg-[var(--gold-tint)] text-[var(--gold-text)] font-semibold">
                        {item.category}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[var(--panel)] border border-[var(--border)] text-[var(--text-muted)]">
                        {item.status}
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Content Card */}
                  <div className="flex-1 min-w-0 p-5 sm:p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] flex flex-col gap-4 transition-colors">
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

                    <h2 className="font-heading font-bold text-[var(--text)] leading-[1.3]">
                      {item.title}
                    </h2>

                    <p className="text-base text-[var(--text-secondary)] leading-[1.65] max-w-prose">
                      {item.description}
                    </p>

                    {safeLink && (
                      <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-end">
                        <a
                          href={safeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-mono font-semibold text-[var(--gold)] hover:underline min-h-[44px] whitespace-nowrap"
                        >
                          <span>Open Release</span>
                          <ExternalLink className="w-4 h-4 shrink-0" />
                        </a>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </article>
  );
};
