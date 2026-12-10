import React, { useState } from 'react';
import {
  FileText,
  Download,
  RefreshCw,
  LogOut,
  Trash2,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
} from 'lucide-react';
import { BioProfile } from '../types';
import { DEFAULT_SITE_SETTINGS, PORTFOLIO_OWNER, SiteSettingsData } from '../data/portfolioConfig';
import { useCvVerificationDownload } from '../hooks/useCvVerificationDownload';
import { type FaceVerificationAudit } from './FaceVerificationModal';

interface DownloadCvBarProps {
  profile: BioProfile;
  settings?: SiteSettingsData;
  uid?: string;
  onAnnounceDownload?: (text: string) => void;
  onPassVerified?: (audit: FaceVerificationAudit) => void;
}

export const DownloadCvBar: React.FC<DownloadCvBarProps> = ({
  profile,
  settings = DEFAULT_SITE_SETTINGS,
  onAnnounceDownload,
}) => {
  const {
    visitor,
    missingEmailNotice,
    isVerifying,
    isDownloading,
    isDeletingData,
    statusMessage,
    errorMessage,
    cooldownSeconds,
    emailLinkEnabled,
    verifyWithFacebook,
    requestEmailLinkVerification,
    downloadVerifiedCv,
    signOutVisitor,
    deleteMyData,
  } = useCvVerificationDownload(settings, profile);

  const [fallbackEmail, setFallbackEmail] = useState('');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const formatCooldown = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <section
      id="cv-download-bar"
      aria-label="Verified CV Preview and Download"
      className="w-full py-12 sm:py-14 bg-[var(--bg)] border-t border-[var(--border)] transition-colors"
    >
      <div className="editorial-container">
        <div className="p-6 sm:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-panel)] space-y-6">
          {/* Top Header: CV Preview Metadata Card */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[var(--border)]">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col items-center justify-center text-[var(--gold)] shrink-0 shadow-xs">
                <FileText className="w-6 h-6" />
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider mt-0.5">
                  PDF
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[var(--gold)] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Executive Resume &amp; Credentials</span>
                  <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                  <span className="text-[var(--text-secondary)]">
                    Last updated: {settings.cvLastUpdated}
                  </span>
                  <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                  <span className="text-[var(--text-muted)]">{settings.cvFileSize}</span>
                </div>

                <h2 className="text-lg sm:text-xl font-heading font-bold text-[var(--text)] tracking-tight">
                  {settings.cvFileName}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                  {PORTFOLIO_OWNER.fullName} ({PORTFOLIO_OWNER.brandName}) — {PORTFOLIO_OWNER.headline}
                </p>
              </div>
            </div>

            {/* Right Action / Signed-in Visitor Controls */}
            {!visitor ? (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <button
                  type="button"
                  id="download-mrs-cv-btn"
                  onClick={() => verifyWithFacebook()}
                  disabled={isVerifying}
                  className="px-5 py-3 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer min-h-[46px] whitespace-nowrap shadow-sm transition-colors disabled:opacity-60"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                      <span>Connecting Facebook...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>Verify with Facebook to download</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  id="download-verified-cv-pdf-btn"
                  onClick={() => downloadVerifiedCv(onAnnounceDownload)}
                  disabled={isDownloading || cooldownSeconds > 0}
                  className="px-5 py-3 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer min-h-[46px] whitespace-nowrap shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isDownloading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                      <span>Preparing PDF...</span>
                    </>
                  ) : cooldownSeconds > 0 ? (
                    <>
                      <Clock className="w-4 h-4 shrink-0" />
                      <span className="tabular-nums">Wait {formatCooldown(cooldownSeconds)}</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 shrink-0" />
                      <span>Download CV (PDF)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={signOutVisitor}
                  className="px-3.5 py-2.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)] inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>

          {/* Signed-in Visitor Identity Bar + Delete My Data */}
          {visitor && (
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {visitor.photoURL ? (
                  <img
                    src={visitor.photoURL}
                    alt={visitor.name}
                    width={40}
                    height={40}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border border-[var(--border)] shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[var(--gold)]/15 text-[var(--gold)] font-mono font-bold text-sm flex items-center justify-center shrink-0">
                    {visitor.name.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-[var(--text)] truncate">
                    Verified as {visitor.name}
                  </p>
                  <p className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                    {visitor.email} · {visitor.providerId}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!confirmDeleteOpen ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-[var(--danger-text)] text-xs font-mono inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Delete my data</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-[var(--text-secondary)]">Erase download logs?</span>
                    <button
                      type="button"
                      disabled={isDeletingData}
                      onClick={async () => {
                        await deleteMyData();
                        setConfirmDeleteOpen(false);
                      }}
                      className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {isDeletingData ? 'Deleting...' : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteOpen(false)}
                      className="px-2.5 py-1 rounded-md bg-[var(--panel)] border border-[var(--border)] text-[var(--text-secondary)] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Optional Email Link Verification Fallback (Gated by portfolioConfig.ts flag) */}
          {!visitor && emailLinkEnabled && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                requestEmailLinkVerification(fallbackEmail);
              }}
              className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)] shrink-0">
                <Mail className="w-3.5 h-3.5 text-[var(--gold)]" />
                <span>Or verify with email link:</span>
              </div>
              <input
                type="email"
                required
                value={fallbackEmail}
                onChange={(e) => setFallbackEmail(e.target.value)}
                placeholder="name@company.com"
                className="flex-1 px-3 py-2 rounded-lg bg-[var(--panel)] border border-[var(--border)] text-xs text-[var(--text)]"
              />
              <button
                type="submit"
                disabled={isVerifying}
                className="px-3.5 py-2 rounded-lg bg-[var(--panel-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--gold)] cursor-pointer whitespace-nowrap"
              >
                Send verification link
              </button>
            </form>
          )}

          {/* Missing Facebook Email Specific Guidance */}
          {missingEmailNotice && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-[var(--text)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Facebook did not provide an email address for your account. Please allow email access on the Facebook confirmation dialog, then verify again.
                </span>
              </div>
              <button
                type="button"
                onClick={() => verifyWithFacebook()}
                className="px-3 py-1.5 rounded-lg bg-[var(--panel)] border border-[var(--border)] text-[var(--gold)] font-semibold shrink-0 cursor-pointer"
              >
                Retry Facebook Verification
              </button>
            </div>
          )}

          {/* Explicit Status & Error Banners */}
          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-[var(--danger-text)] text-xs font-mono flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[var(--success-text)] text-xs font-mono flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Consent & Policy Transparency Notice */}
          <div className="text-[11px] font-mono text-[var(--text-muted)] leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <p>
              <strong>Verification Notice:</strong> Signing in verifies your identity and logs your name, email, Facebook profile photo URL, timestamp, and referrer to protect credentials (1 download / 10 min).
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <a href="/privacy" className="text-[var(--gold)] hover:underline">
                Privacy Policy
              </a>
              <span aria-hidden="true">·</span>
              <a href="/data-deletion" className="text-[var(--gold)] hover:underline">
                Data Deletion
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
