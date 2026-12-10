import React, { useState } from 'react';
import {
  Trash2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Mail,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, PORTFOLIO_OWNER } from '../data/portfolioConfig';
import { INITIAL_BIO_PROFILE } from '../data/defaultProfile';
import { useCvVerificationDownload } from '../hooks/useCvVerificationDownload';
import { sanitizeMailtoHref } from '../utils/inputSanitization';

export const DataDeletionPage: React.FC = () => {
  const {
    visitor,
    isDeletingData,
    statusMessage,
    errorMessage,
    verifyWithFacebook,
    deleteMyData,
    signOutVisitor,
  } = useCvVerificationDownload(DEFAULT_SITE_SETTINGS, INITIAL_BIO_PROFILE);

  const [confirmed, setConfirmed] = useState(false);

  return (
    <article className="max-w-4xl space-y-6">
      <section className="p-6 sm:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--gold)] font-semibold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Meta / Facebook User Data Deletion Instructions</span>
        </div>

        <h2 className="text-xl font-heading font-bold text-[var(--text)]">
          What Data Is Stored &amp; How to Erase It Permanently
        </h2>

        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          When you verify with Facebook to download Mahbubur Rahman Shahin&rsquo;s executive CV, only your Firebase user UID, display name, email address, public profile photo URL, download timestamp, and page referrer are recorded in Firebase Firestore to unlock access and enforce download rate limits.
        </p>

        <ul className="space-y-2 text-sm text-[var(--text-secondary)] list-disc pl-5">
          <li>
            <strong>Instant Self-Service Deletion:</strong> Sign in with your verified account below and click <strong>Delete my data</strong> to permanently remove your download logs and profile records immediately.
          </li>
          <li>
            <strong>Revoke App Access on Facebook:</strong> Open your Facebook account Settings &amp; Privacy → Settings → Apps and Websites, locate this portfolio app, and click <strong>Remove</strong>.
          </li>
          <li>
            <strong>Email Deletion Request:</strong> Email{' '}
            <a href={sanitizeMailtoHref(PORTFOLIO_OWNER.email)} className="text-[var(--gold)] hover:underline">
              {PORTFOLIO_OWNER.email}
            </a>{' '}
            from your registered address with subject <em>&ldquo;Data Deletion Request&rdquo;</em>; all matching records are wiped within 48 hours.
          </li>
        </ul>
      </section>

      <section className="p-6 sm:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
        <h3 className="text-lg font-heading font-bold text-[var(--text)]">
          Self-Service Account &amp; Download Log Removal
        </h3>

        {!visitor ? (
          <div className="space-y-3">
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Sign in with the Facebook account you previously used to locate and erase your stored records automatically.
            </p>
            <button
              type="button"
              onClick={() => verifyWithFacebook()}
              className="px-4 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Sign in with Facebook to Delete Records</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">{visitor.name}</p>
                <p className="text-xs font-mono text-[var(--text-muted)]">{visitor.email}</p>
              </div>
              <div className="flex items-center gap-2">
                {!confirmed ? (
                  <button
                    type="button"
                    onClick={() => setConfirmed(true)}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete my data</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isDeletingData}
                    onClick={async () => {
                      await deleteMyData();
                      setConfirmed(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isDeletingData && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>Confirm Permanent Erase</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={signOutVisitor}
                  className="px-3 py-2 rounded-xl bg-[var(--panel)] border border-[var(--border)] text-xs text-[var(--text-secondary)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          </div>
        )}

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
