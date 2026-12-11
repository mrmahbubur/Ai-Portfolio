import React, { useState } from 'react';
import {
  FileText,
  Download,
  RefreshCw,
  Trash2,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  ScanFace,
  BadgeCheck,
} from 'lucide-react';
import { BioProfile } from '../types';
import { Container } from './Container';
import { DEFAULT_SITE_SETTINGS, PORTFOLIO_OWNER, SiteSettingsData } from '../data/portfolioConfig';
import { useCvVerificationDownload } from '../hooks/useCvVerificationDownload';
import {
  FaceVerificationModal,
  type FaceVerificationAudit,
} from './FaceVerificationModal';

interface DownloadCvBarProps {
  profile: BioProfile;
  settings?: SiteSettingsData;
  uid?: string;
  verifiedPass?: FaceVerificationAudit | null;
  onAnnounceDownload?: (text: string) => void;
  onPassVerified?: (audit: FaceVerificationAudit | null) => void;
}

export const DownloadCvBar: React.FC<DownloadCvBarProps> = ({
  profile,
  settings = DEFAULT_SITE_SETTINGS,
  uid,
  verifiedPass,
  onAnnounceDownload,
  onPassVerified,
}) => {
  const {
    facePass,
    isFaceModalOpen,
    isDownloading,
    isClearingData,
    statusMessage,
    errorMessage,
    cooldownSeconds,
    openFaceVerification,
    closeFaceVerification,
    handleFaceVerified,
    downloadVerifiedCv,
    clearPassAndData,
  } = useCvVerificationDownload(settings, profile, verifiedPass, onPassVerified);

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const formatCooldown = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <section
        id="cv-download-bar"
        aria-label="Face-Verified CV Preview and Download"
        className="w-full py-16 sm:py-24 lg:py-32 bg-[var(--bg)] border-t border-[var(--border)] transition-colors scroll-mt-16 lg:scroll-mt-[72px]"
      >
        <Container>
          {/* Single Centered Large Card (max-w-960px, 5-col 4:5 preview left / 7-col info right) */}
          <div className="max-w-[960px] mx-auto p-5 sm:p-6 lg:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-panel)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left (5 cols): Styled 4:5 PDF Preview Thumbnail + Last Updated Label */}
              <div className="lg:col-span-5 flex flex-col items-center min-w-0">
                <div className="w-full max-w-[240px] lg:max-w-[280px] mx-auto aspect-[4/5] rounded-2xl bg-[var(--bg)] border border-[var(--border)] shadow-[var(--shadow-card)] p-5 flex flex-col justify-between overflow-hidden">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[var(--gold)]">
                        PDF · A4
                      </span>
                      <FileText className="w-4 h-4 text-[var(--gold)] shrink-0" />
                    </div>
                    <div>
                      <p className="text-sm font-heading font-bold text-[var(--text)] leading-snug">
                        {PORTFOLIO_OWNER.fullName}
                      </p>
                      <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5 truncate">
                        {PORTFOLIO_OWNER.brandName} · Curriculum Vitae
                      </p>
                    </div>
                    <div aria-hidden="true" className="space-y-2 pt-2">
                      <div className="h-2 w-3/4 rounded bg-[var(--panel-raised)]" />
                      <div className="h-2 w-full rounded bg-[var(--panel-raised)]" />
                      <div className="h-2 w-5/6 rounded bg-[var(--panel-raised)]" />
                      <div className="h-2 w-2/3 rounded bg-[var(--panel-raised)] mt-3" />
                      <div className="h-2 w-11/12 rounded bg-[var(--panel-raised)]" />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[10.5px] font-mono text-[var(--text-muted)]">
                    <span>Executive Resume</span>
                    <span className="text-[var(--gold)] font-semibold">{settings.cvFileSize}</span>
                  </div>
                </div>

                <p className="mt-3 text-xs font-mono text-[var(--text-muted)] text-center">
                  Last updated: {settings.cvLastUpdated}
                </p>
              </div>

              {/* Right (7 cols): Title, 2-Line Description, Info Chips, Consent, Reserved Action Slot */}
              <div className="lg:col-span-7 min-w-0 flex flex-col justify-between space-y-4">
                <div className="space-y-3 min-w-0">
                  <span className="text-xs font-mono text-[var(--gold)] font-semibold uppercase tracking-[0.08em] inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Executive Resume &amp; Credentials</span>
                  </span>

                  <h2 className="font-heading font-bold text-[var(--text)] tracking-tight break-words">
                    {settings.cvFileName}
                  </h2>

                  <p className="text-base text-[var(--text-secondary)] leading-[1.65] line-clamp-2 max-w-prose">
                    {PORTFOLIO_OWNER.fullName} ({PORTFOLIO_OWNER.brandName}) — {PORTFOLIO_OWNER.headline}
                  </p>

                  {/* File Info Chips */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-mono">
                    <span className="px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[var(--gold)] font-semibold">
                      PDF
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[var(--text-secondary)]">
                      {settings.cvFileSize}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[var(--text-muted)]">
                      Updated {settings.cvLastUpdated}
                    </span>
                  </div>
                </div>

                {/* Consent & Transparency Notice */}
                <div className="text-xs text-[var(--text-muted)] leading-relaxed space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
                  <p>
                    <strong>Biometric Verification Notice:</strong> Live camera or portrait face verification confirms human presence (ICAO Doc 9303 &amp; Gemini Vision) to prevent automated scraping and issue a watermarked CV PDF (1 download / 10 min).
                  </p>
                  <div className="flex flex-wrap items-center gap-3 font-mono">
                    <a href="/privacy" className="text-[var(--gold)] hover:underline">
                      Privacy Policy
                    </a>
                    <span aria-hidden="true">·</span>
                    <a href="/data-deletion" className="text-[var(--gold)] hover:underline">
                      Data Deletion
                    </a>
                  </div>
                </div>

                {/* Reserved-Height Primary Action Area (prevents height jump on verification toggle) */}
                <div className="min-h-[120px] flex flex-col justify-center gap-3 pt-2">
                  {!facePass ? (
                    <button
                      type="button"
                      id="download-mrs-cv-btn"
                      onClick={openFaceVerification}
                      className="w-full sm:w-auto self-start h-12 px-6 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-sm transition-colors"
                    >
                      <ScanFace className="w-5 h-5 shrink-0" />
                      <span>Verify Face to Download CV</span>
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-[var(--success-text)] flex items-center justify-center shrink-0">
                          <BadgeCheck className="w-6 h-6" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--success-text)] truncate">
                            Human Face Pass Active · {facePass.confidence}% Confidence
                          </p>
                          <p className="text-xs font-mono text-[var(--text-muted)] truncate">
                            Pass {facePass.verificationId || 'VF-ACTIVE'} ·{' '}
                            {facePass.method === 'gemini_vision_biometric'
                              ? 'Gemini Vision Biometric'
                              : 'Dual-Frame Biometric Vision'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                        <button
                          type="button"
                          id="download-verified-cv-pdf-btn"
                          onClick={() => downloadVerifiedCv(onAnnounceDownload)}
                          disabled={isDownloading || cooldownSeconds > 0}
                          className="w-full sm:w-auto h-12 px-6 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {isDownloading ? (
                            <>
                              <RefreshCw className="w-5 h-5 animate-spin shrink-0" />
                              <span>Preparing PDF...</span>
                            </>
                          ) : cooldownSeconds > 0 ? (
                            <>
                              <Clock className="w-5 h-5 shrink-0" />
                              <span className="tabular-nums">Wait {formatCooldown(cooldownSeconds)}</span>
                            </>
                          ) : (
                            <>
                              <Download className="w-5 h-5 shrink-0" />
                              <span>Download CV (PDF)</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={openFaceVerification}
                          className="h-12 px-4 rounded-xl bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--gold)] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                        >
                          <ScanFace className="w-5 h-5 shrink-0" />
                          <span>Re-verify Face</span>
                        </button>

                        {!confirmClearOpen ? (
                          <button
                            type="button"
                            onClick={() => setConfirmClearOpen(true)}
                            className="min-h-[44px] px-3 rounded-xl text-[var(--danger-text)] hover:bg-rose-500/10 text-xs font-mono inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-4 h-4 shrink-0" />
                            <span>Clear verification pass</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 text-xs font-mono">
                            <span className="text-[var(--text-secondary)]">Clear pass?</span>
                            <button
                              type="button"
                              disabled={isClearingData}
                              onClick={async () => {
                                await clearPassAndData();
                                setConfirmClearOpen(false);
                              }}
                              className="min-h-[44px] px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer disabled:opacity-60"
                            >
                              {isClearingData ? 'Clearing...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmClearOpen(false)}
                              className="min-h-[44px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text-secondary)] cursor-pointer"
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
                      className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-[var(--danger-text)] text-xs font-mono flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {statusMessage && (
                    <div
                      role="status"
                      className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[var(--success-text)] text-xs font-mono flex items-start gap-2"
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
      </section>

      <FaceVerificationModal
        isOpen={isFaceModalOpen}
        mode="cv_download"
        uid={uid}
        onClose={closeFaceVerification}
        onVerified={(faceCapture, audit) =>
          handleFaceVerified(faceCapture, audit, true, onAnnounceDownload)
        }
        onAnnounce={onAnnounceDownload}
      />
    </>
  );
};
