import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Mail, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { Container } from '../components/Container';
import { LabUpdateEntry } from '../data/portfolioConfig';
import { isWithinLastDays } from '../hooks/useLabUpdates';
import { db, auth } from '../lib/firebase';
import {
  INPUT_LIMITS,
  isValidEmailAddress,
  sanitizeEmailInput,
  sanitizeSafeHref,
} from '../utils/inputSanitization';

interface WhatsNewLabStripProps {
  updates: LabUpdateEntry[];
  loading?: boolean;
}

function buildEmailDocId(email: string): string {
  const safe = email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 96);
  return `sub_${safe || Date.now().toString(36)}`;
}

export const WhatsNewLabStrip: React.FC<WhatsNewLabStripProps> = ({ updates, loading }) => {
  const topThree = (updates || []).slice(0, 3);
  const [subEmail, setSubEmail] = useState('');
  const [subStatus, setSubStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [subMessage, setSubMessage] = useState<string | null>(null);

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
        source: 'lab_updates_home',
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
        setSubMessage(serverError || 'Unable to subscribe right now. Please try again.');
        return;
      }

      setSubStatus('success');
      setSubMessage(`Subscribed ${cleaned} to Lab releases.`);
      setSubEmail('');
    } catch {
      setSubStatus('error');
      setSubMessage('Unable to subscribe right now. Please try again.');
    }
  };

  return (
    <section
      id="whats-new-lab"
      aria-label="Lab: What is new"
      className="reveal-section section-band w-full bg-[var(--bg)] border-b border-[var(--line)]"
    >
      <Container className="space-y-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
          <div className="flex justify-center">
            <span className="eyebrow">Lab · releases &amp; experiments</span>
          </div>
          <h2 className="font-heading font-semibold text-[var(--ink)]">
            What&rsquo;s New in the Lab
          </h2>
          <p className="text-base text-[var(--ink-2)] leading-[1.65] max-w-[65ch] mx-auto">
            Recent platform launches, multimodal AI releases, and web engineering updates.
          </p>
        </div>

        {/* 1 col mobile, 2 cols tablet, 3 cols desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {loading && topThree.length === 0 ? (
            <div className="lg:col-span-3 p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink-2)] text-center">
              Loading recent Lab releases...
            </div>
          ) : (
            topThree.map((item) => {
              const isLatest = isWithinLastDays(item.date || item.createdAt, 30);
              const safeLink = item.link ? sanitizeSafeHref(item.link) : '';
              return (
                <article
                  key={item.id}
                  className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--gold)] shadow-[var(--shadow-card)] flex flex-col gap-4 transition-all duration-150 hover:-translate-y-0.5 min-w-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-2.5 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[var(--ink)]">
                        {item.category}
                      </span>
                      {isLatest && (
                        <span className="text-xs font-semibold text-[var(--success)]">
                          Latest
                        </span>
                      )}
                    </div>
                    <time
                      dateTime={item.date}
                      className="font-mono text-[13px] text-[var(--ink-2)] whitespace-nowrap shrink-0"
                    >
                      {item.date}
                    </time>
                  </div>

                  <div className="space-y-2.5 min-w-0">
                    <h3 className="font-heading font-semibold text-[var(--ink)] leading-[1.3] line-clamp-3">
                      {item.title}
                    </h3>

                    <p className="text-base text-[var(--ink-2)] leading-[1.65] line-clamp-3">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-auto pt-4 border-t border-[var(--line)] flex items-center justify-between gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] font-medium text-[var(--ink-2)]">
                      {item.status}
                    </span>
                    {safeLink ? (
                      <a
                        href={safeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-[var(--gold-text)] hover:underline font-semibold min-h-[44px] whitespace-nowrap"
                      >
                        <span>Explore</span>
                        <ExternalLink className="w-4 h-4 shrink-0" />
                      </a>
                    ) : (
                      <a
                        href="/updates"
                        className="inline-flex items-center gap-1.5 text-sm text-[var(--gold-text)] hover:underline font-semibold min-h-[44px] whitespace-nowrap"
                      >
                        <span>Explore</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Footer Strip: View All Link + Inline Subscribe Form */}
        <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1 min-w-0">
            <a
              href="/updates"
              className="inline-flex items-center gap-2 text-base font-semibold text-[var(--gold-text)] hover:underline min-h-[44px]"
            >
              <span>View all Lab updates</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>
            <p className="text-sm text-[var(--ink-2)]">
              Get a brief note when new tools, releases, or technical guides go live.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="w-full lg:w-auto lg:min-w-[420px] space-y-2 no-speak"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="home-lab-subscribe" className="sr-only">
                Email address for Lab updates
              </label>
              <input
                id="home-lab-subscribe"
                type="email"
                required
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder="you@company.com"
                className="flex-1 min-w-0 h-12 px-4 rounded-[12px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--gold)] text-base text-[var(--ink)] placeholder:text-[var(--ink-2)]"
              />
              <button
                type="submit"
                disabled={subStatus === 'submitting'}
                className="w-full sm:w-auto h-12 px-6 rounded-[12px] bg-[var(--gold)] text-[var(--on-gold)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 hover:opacity-95 transition-opacity"
              >
                {subStatus === 'submitting' ? (
                  <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                ) : (
                  <Mail className="w-4 h-4 shrink-0" />
                )}
                <span>Subscribe</span>
              </button>
            </div>
            {subMessage && (
              <p
                role="status"
                className={`text-xs flex items-center gap-1.5 ${
                  subStatus === 'error' ? 'text-[var(--danger)]' : 'text-[var(--success)]'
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
      </Container>
    </section>
  );
};
