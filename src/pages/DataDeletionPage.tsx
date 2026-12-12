import React, { useState } from 'react';
import {
  Trash2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Mail,
  RefreshCw,
} from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, PORTFOLIO_OWNER } from '../data/portfolioConfig';
import { INITIAL_BIO_PROFILE } from '../data/defaultProfile';
import { useCvVerificationDownload } from '../hooks/useCvVerificationDownload';
import { sanitizeMailtoHref } from '../utils/inputSanitization';

export const DataDeletionPage: React.FC = () => {
  const {
    visitor,
    isClearingData,
    statusMessage,
    errorMessage,
    clearPassAndData,
  } = useCvVerificationDownload(DEFAULT_SITE_SETTINGS, INITIAL_BIO_PROFILE);

  const [confirmed, setConfirmed] = useState(false);

  return (
    <article className="max-w-4xl space-y-6">
      <section className="p-6 sm:p-8 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] space-y-4">
        <div className="eyebrow">Verification and Privacy</div>

        <h2 className="text-2xl font-heading text-[var(--ink)]">
          What Verification Data Is Processed &amp; How to Erase It
        </h2>

        <p className="text-base text-[var(--ink-2)] leading-[1.65]">
          To prevent automated scraping of Mahbubur Rahman Shahin&rsquo;s executive CV credentials, downloads require quick human face verification (via live camera scan or portrait photo). Only your submitted frame is analyzed to confirm a real human visitor and issue a short-lived signed download pass — no social media login is required.
        </p>

        <ul className="space-y-2.5 text-sm text-[var(--ink-2)] list-disc pl-5 leading-relaxed">
          <li>
            <strong>No Social Login Required:</strong> No Facebook or third-party social credentials, friend lists, or posting permissions are ever requested.
          </li>
          <li>
            <strong>Self-Service Erasure:</strong> Click <strong>Delete my data</strong> below to revoke your active face verification pass and permanently erase your captured portrait photo and matching audit records.
          </li>
          <li>
            <strong>Manual Deletion Request:</strong> Email{' '}
            <a href={sanitizeMailtoHref(PORTFOLIO_OWNER.email)} className="text-[var(--gold-text)] font-semibold hover:underline">
              {PORTFOLIO_OWNER.email}
            </a>{' '}
            with subject <em>&ldquo;Data Deletion Request&rdquo;</em>; any stored inquiry, subscriber, or verification record is erased within 48 hours.
          </li>
        </ul>
      </section>

      <section className="p-6 sm:p-8 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] space-y-4">
        <h3 className="text-xl font-heading text-[var(--ink)]">
          Self-Service Face Verification Pass &amp; Capture Clearance
        </h3>

        <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[var(--gold)] text-[var(--on-gold)] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--ink)]">
                {visitor
                  ? `Active face verification pass (${visitor.displayName}${visitor.email ? ` · ${visitor.email}` : ''})`
                  : 'No active face verification pass stored'}
              </p>
              <p className="text-xs text-[var(--ink-2)] mt-0.5">
                Revokes your browser verification pass and permanently deletes stored portrait capture &amp; matching records
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!confirmed ? (
              <button
                type="button"
                onClick={() => setConfirmed(true)}
                className="min-h-[44px] px-4 rounded-[12px] bg-[var(--danger)] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete my data</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={isClearingData}
                  onClick={async () => {
                    await clearPassAndData();
                    setConfirmed(false);
                  }}
                  className="min-h-[44px] px-4 rounded-[12px] bg-[var(--danger)] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isClearingData && <RefreshCw className="w-4 h-4 animate-spin" />}
                  <span>Confirm Permanent Erase</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmed(false)}
                  className="min-h-[44px] px-4 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink-2)] cursor-pointer"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>

        {errorMessage && (
          <p role="alert" className="text-xs text-[var(--danger)] flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </p>
        )}

        {statusMessage && (
          <p role="status" className="text-xs text-[var(--success)] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </p>
        )}

        <div className="pt-3 border-t border-[var(--line)] text-xs font-mono text-[var(--ink-2)] flex items-center gap-2">
          <Mail className="w-4 h-4 text-[var(--gold)] shrink-0" />
          <span>Data Controller Contact: {PORTFOLIO_OWNER.email}</span>
        </div>
      </section>
    </article>
  );
};
