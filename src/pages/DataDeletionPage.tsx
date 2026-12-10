import React, { useState } from 'react';
import {
  Trash2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Mail,
  RefreshCw,
  ScanFace,
} from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, PORTFOLIO_OWNER } from '../data/portfolioConfig';
import { INITIAL_BIO_PROFILE } from '../data/defaultProfile';
import { useCvVerificationDownload } from '../hooks/useCvVerificationDownload';
import { sanitizeMailtoHref } from '../utils/inputSanitization';

export const DataDeletionPage: React.FC = () => {
  const {
    facePass,
    isClearingData,
    statusMessage,
    errorMessage,
    clearPassAndData,
  } = useCvVerificationDownload(DEFAULT_SITE_SETTINGS, INITIAL_BIO_PROFILE);

  const [confirmed, setConfirmed] = useState(false);

  return (
    <article className="max-w-4xl space-y-6">
      <section className="p-6 sm:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--gold)] font-semibold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Biometric Face Pass &amp; Visitor Data Removal</span>
        </div>

        <h2 className="text-xl font-heading font-bold text-[var(--text)]">
          What Verification Data Is Processed &amp; How to Erase It
        </h2>

        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          To prevent automated scraping of Mahbubur Rahman Shahin&rsquo;s executive CV credentials, downloads require live human Face Verification. Only a non-PII cryptographic biometric pass receipt (Pass ID, confidence score, and expiration timestamp) is held temporarily in browser session storage, alongside watermarked document audit notifications dispatched to the portfolio owner.
        </p>

        <ul className="space-y-2 text-sm text-[var(--text-secondary)] list-disc pl-5">
          <li>
            <strong>Zero Social Login Tracking:</strong> No third-party social OAuth account is required to complete Face Verification and download the executive CV.
          </li>
          <li>
            <strong>Instant Self-Service Clearance:</strong> Click <strong>Clear Face Pass &amp; Records</strong> below to invalidate your active session biometric token and purge any matching signed-in download logs immediately.
          </li>
          <li>
            <strong>Email Deletion Request:</strong> Email{' '}
            <a href={sanitizeMailtoHref(PORTFOLIO_OWNER.email)} className="text-[var(--gold)] hover:underline">
              {PORTFOLIO_OWNER.email}
            </a>{' '}
            with subject <em>&ldquo;Data Deletion Request&rdquo;</em>; any stored inquiry, subscriber, or verification audit record is erased within 48 hours.
          </li>
        </ul>
      </section>

      <section className="p-6 sm:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
        <h3 className="text-lg font-heading font-bold text-[var(--text)]">
          Self-Service Verification Pass &amp; Record Clearance
        </h3>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[var(--gold)]/15 text-[var(--gold)] flex items-center justify-center shrink-0">
              <ScanFace className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text)]">
                {facePass
                  ? `Active Biometric Pass (${facePass.verificationId || 'VF-ACTIVE'} · ${facePass.confidence}%)`
                  : 'No active browser Face Verification pass stored'}
              </p>
              <p className="text-xs font-mono text-[var(--text-muted)]">
                Clears session verification tokens and signed-in Firestore download logs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!confirmed ? (
              <button
                type="button"
                onClick={() => setConfirmed(true)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Face Pass &amp; Records</span>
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
                  className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isClearingData && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Permanent Erase</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmed(false)}
                  className="px-3 py-2 rounded-xl bg-[var(--panel)] border border-[var(--border)] text-xs text-[var(--text-secondary)] cursor-pointer"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>

        {errorMessage && (
          <p className="text-xs font-mono text-[var(--danger-text)] flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </p>
        )}

        {statusMessage && (
          <p className="text-xs font-mono text-[var(--success-text)] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </p>
        )}

        <div className="pt-3 border-t border-[var(--border-subtle)] text-xs font-mono text-[var(--text-muted)] flex items-center gap-2">
          <Mail className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
          <span>Direct Data Controller Contact: {PORTFOLIO_OWNER.email}</span>
        </div>
      </section>
    </article>
  );
};
