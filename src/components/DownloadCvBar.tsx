import React, { useState } from 'react';
import {
  FileText,
  Download,
  RefreshCw,
  Trash2,
  Camera,
  AlertCircle,
  CheckCircle2,
  Clock,
  LogOut,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { BioProfile } from '../types';
import { Container } from './Container';
import {
  CV_VERIFICATION_MODE,
  DEFAULT_SITE_SETTINGS,
  PORTFOLIO_OWNER,
  SiteSettingsData,
} from '../data/portfolioConfig';
import { useCvVerificationDownload } from '../hooks/useCvVerificationDownload';
import { FaceVerificationModal } from './FaceVerificationModal';

interface DownloadCvBarProps {
  profile: BioProfile;
  settings?: SiteSettingsData;
  onAnnounceDownload?: (text: string) => void;
  onOpenAuthModal?: (tab?: 'signin' | 'signup') => void;
}

export const DownloadCvBar: React.FC<DownloadCvBarProps> = ({
  profile,
  settings = DEFAULT_SITE_SETTINGS,
  onAnnounceDownload,
  onOpenAuthModal,
}) => {
  const {
    visitor,
    isFaceModalOpen,
    closeFaceModal,
    applyVerifiedFacePass,
    authStatus,
    optionalContactEmail,
    setOptionalContactEmail,
    isDownloading,
    isClearingData,
    statusMessage,
    errorMessage,
    cooldownSeconds,
    startVerificationLogin,
    downloadVerifiedCv,
    handleSignOut,
    clearPassAndData,
  } = useCvVerificationDownload(settings, profile);

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const formatCooldown = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const initials = (visitor?.displayName || 'FV')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <section
      id="cv-download-bar"
      aria-label="Verified CV Preview and Download"
      className="reveal-section w-full section-band bg-[var(--bg)] border-t border-[var(--line)] scroll-mt-16 lg:scroll-mt-[72px]"
    >
      <Container>
        <div className="max-w-[960px] mx-auto p-6 sm:p-8 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Preview Thumbnail (Mobile first centered max-240px, Desktop 5 cols left) */}
            <div className="lg:col-span-5 flex flex-col items-center min-w-0">
              <div className="w-full max-w-[240px] lg:max-w-[280px] mx-auto aspect-[4/5] rounded-2xl bg-[var(--surface-2)] border border-[var(--line)] shadow-[var(--shadow-card)] p-5 flex flex-col justify-between overflow-hidden">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--line)]">
                    <span className="text-[12px] font-mono font-semibold text-[var(--gold-text)]">
                      PDF · A4
                    </span>
                    <FileText className="w-4 h-4 text-[var(--gold)] shrink-0" />
                  </div>
                  <div>
                    <p className="text-base font-heading font-semibold text-[var(--ink)] leading-snug">
                      {PORTFOLIO_OWNER.fullName}
                    </p>
                    <p className="text-xs font-mono text-[var(--ink-2)] mt-1">
                      {PORTFOLIO_OWNER.brandName} · Executive CV
                    </p>
                  </div>
                  <div aria-hidden="true" className="space-y-2 pt-2">
                    <div className="h-2 w-3/4 rounded bg-[var(--line)]" />
                    <div className="h-2 w-full rounded bg-[var(--line)]" />
                    <div className="h-2 w-5/6 rounded bg-[var(--line)]" />
                    <div className="h-2 w-2/3 rounded bg-[var(--line)] mt-3" />
                    <div className="h-2 w-11/12 rounded bg-[var(--line)]" />
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between text-xs font-mono text-[var(--ink-2)]">
                  <span>PDF</span>
                  <span className="text-[var(--gold-text)] font-semibold">{settings.cvFileSize}</span>
                </div>
              </div>

              <p className="mt-3 text-xs font-mono text-[var(--ink-2)] whitespace-nowrap text-center">
                Last updated: {settings.cvLastUpdated}
              </p>
            </div>

            {/* Details & Reserved Auth Swap Slot (Desktop 7 cols right) */}
            <div className="lg:col-span-7 min-w-0 flex flex-col justify-between space-y-4">
              <div className="space-y-3 min-w-0">
                <span className="eyebrow">Executive resume and credentials</span>

                <h2 className="font-heading text-[var(--ink)] break-words">
                  {settings.cvFileName}
                </h2>

                <p className="text-base text-[var(--ink-2)] leading-[1.65]">
                  {PORTFOLIO_OWNER.fullName} ({PORTFOLIO_OWNER.brandName}) — {PORTFOLIO_OWNER.headline}
                </p>

                {/* Metadata chips */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-mono">
                  <span className="px-3 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-[var(--gold-text)] font-semibold">
                    PDF
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-[var(--ink)]">
                    {settings.cvFileSize}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-[var(--ink-2)] whitespace-nowrap">
                    Updated {settings.cvLastUpdated}
                  </span>
                </div>
              </div>

              {/* Short Consent Notice & Policy Links */}
              <div className="text-sm text-[var(--ink-2)] leading-relaxed space-y-2 pt-3 border-t border-[var(--line)]">
                <p>
                  {CV_VERIFICATION_MODE === 'face'
                    ? 'Complete quick Persona automatic face verification (hands-free camera scan or portrait photo) to confirm a real human visitor — 1 download per 10 minutes, no social login needed.'
                    : 'Sign in with your email account to confirm a real visitor request and prevent scraping (1 download per 10 minutes).'}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                  <a href="/privacy" className="text-[var(--gold-text)] hover:underline">
                    Privacy Policy
                  </a>
                  <span aria-hidden="true" className="text-[var(--line)]">|</span>
                  <a href="/data-deletion" className="text-[var(--gold-text)] hover:underline">
                    Data Deletion
                  </a>
                </div>
              </div>

              {/* Reserved Height Container (prevents layout jump when verification status swaps) */}
              <div className="min-h-[148px] flex flex-col justify-center gap-3 pt-2">
                {!visitor ? (
                  <div className="space-y-3">
                    <button
                      type="button"
                      id="download-mrs-cv-btn"
                      disabled={authStatus === 'verifying_face'}
                      onClick={() =>
                        startVerificationLogin(() => onOpenAuthModal?.('signin'))
                      }
                      className="w-full sm:w-auto min-h-[48px] px-6 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--on-gold)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60 disabled:cursor-wait"
                    >
                      {authStatus === 'verifying_face' ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                          <span>Opening Face Verification...</span>
                        </>
                      ) : CV_VERIFICATION_MODE === 'face' ? (
                        <>
                          <Camera className="w-4 h-4 shrink-0" />
                          <span>Verify Face to download</span>
                        </>
                      ) : (
                        <>
                          <Mail className="w-4 h-4 shrink-0" />
                          <span>Sign in with Email to download</span>
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Verified Face Pass Identity Row */}
                    <div className="flex items-center justify-between gap-3 p-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)]">
                      <div className="flex items-center gap-3 min-w-0">
                        {visitor.photoURL ? (
                          <img
                            src={visitor.photoURL}
                            alt={visitor.displayName}
                            className="w-10 h-10 rounded-full object-cover border border-[var(--gold)] shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-[var(--gold)] text-[var(--on-gold)] text-sm font-bold flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--ink)] truncate flex items-center gap-1.5">
                            <span className="truncate">{visitor.displayName}</span>
                            {typeof visitor.confidence === 'number' && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--success)] shrink-0">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                {visitor.confidence}%
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[var(--ink-2)] truncate">
                            {visitor.email
                              ? visitor.email
                              : 'Face verified · No email entered (optional)'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="min-h-[44px] px-3 rounded-[10px] text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <LogOut className="w-4 h-4 shrink-0" />
                        <span>Clear pass</span>
                      </button>
                    </div>

                    {/* Optional Contact Email input when not entered during face scan */}
                    {authStatus === 'no_email' && (
                      <div className="space-y-1.5">
                        <label
                          htmlFor="cv-optional-email"
                          className="block text-xs font-semibold text-[var(--ink-2)]"
                        >
                          Optional contact email (leave blank to download without sharing an email)
                        </label>
                        <input
                          id="cv-optional-email"
                          type="email"
                          value={optionalContactEmail}
                          onChange={(e) => setOptionalContactEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full h-11 px-3 rounded-[12px] bg-[var(--bg)] border border-[var(--line)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--gold)]"
                        />
                      </div>
                    )}

                    {/* Primary Download + Delete my data row */}
                    <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                      <button
                        type="button"
                        id="download-verified-cv-pdf-btn"
                        onClick={() => downloadVerifiedCv(onAnnounceDownload)}
                        disabled={isDownloading || cooldownSeconds > 0}
                        className="w-full sm:w-auto min-h-[48px] px-6 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--on-gold)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {isDownloading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                            <span>Preparing PDF...</span>
                          </>
                        ) : cooldownSeconds > 0 ? (
                          <>
                            <Clock className="w-4 h-4 shrink-0" />
                            <span className="font-mono tabular-nums">
                              Available in {formatCooldown(cooldownSeconds)}
                            </span>
                          </>
                        ) : (
                          <>
                            <Download className="w-4 h-4 shrink-0" />
                            <span>Download CV (PDF)</span>
                          </>
                        )}
                      </button>

                      {!confirmClearOpen ? (
                        <button
                          type="button"
                          onClick={() => setConfirmClearOpen(true)}
                          className="min-h-[44px] px-3 rounded-[12px] text-[var(--danger)] hover:bg-[var(--surface-2)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 shrink-0" />
                          <span>Delete my data</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-[var(--ink-2)]">Erase capture &amp; pass?</span>
                          <button
                            type="button"
                            disabled={isClearingData}
                            onClick={async () => {
                              await clearPassAndData();
                              setConfirmClearOpen(false);
                            }}
                            className="min-h-[44px] px-3 rounded-[10px] bg-[var(--danger)] text-white font-semibold cursor-pointer disabled:opacity-60"
                          >
                            {isClearingData ? 'Erasing...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmClearOpen(false)}
                            className="min-h-[44px] px-3 rounded-[10px] bg-[var(--surface-2)] border border-[var(--line)] text-[var(--ink-2)] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--danger)] text-[var(--danger)] text-xs flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {statusMessage && (
                  <div
                    role="status"
                    className="p-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--success)] text-[var(--success)] text-xs flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{statusMessage}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Container>

      <FaceVerificationModal
        isOpen={isFaceModalOpen}
        onClose={closeFaceModal}
        onVerified={applyVerifiedFacePass}
      />
    </section>
  );
};
