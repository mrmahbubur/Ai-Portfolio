import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  getDocs,
  setDoc,
  deleteDoc,
  doc,
  query,
  where,
  limit,
} from 'firebase/firestore';
import { ref, getDownloadURL } from 'firebase/storage';
import {
  auth,
  db,
  storage,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { FEATURE_FLAGS, SiteSettingsData } from '../data/portfolioConfig';
import { BioProfile, CvWatermarkConfig } from '../types';
import { generateMrsCvPdf, getFormattedCvFilename } from '../utils/cvPdfGenerator';
import { generateUniqueCvDocId } from '../utils/cvTracking';
import { collectComprehensiveClientTelemetry } from '../utils/telemetry';
import {
  FaceVerificationAudit,
  VERIFIED_PASS_STORAGE_KEY,
} from '../components/FaceVerificationModal';

const COOLDOWN_STORAGE_KEY = 'mrs_cv_download_cooldown_until';

function readStoredFacePass(): FaceVerificationAudit | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(VERIFIED_PASS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FaceVerificationAudit;
    if (!parsed?.verificationToken) return null;
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      sessionStorage.removeItem(VERIFIED_PASS_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function readStoredCooldownSeconds(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(COOLDOWN_STORAGE_KEY);
    const untilMs = Number(raw || 0);
    if (!Number.isFinite(untilMs) || untilMs <= Date.now()) {
      localStorage.removeItem(COOLDOWN_STORAGE_KEY);
      return 0;
    }
    return Math.ceil((untilMs - Date.now()) / 1000);
  } catch {
    return 0;
  }
}

export function useCvVerificationDownload(
  settings: SiteSettingsData,
  profile: BioProfile,
  externalPass?: FaceVerificationAudit | null,
  onPassChanged?: (audit: FaceVerificationAudit | null) => void
) {
  const [facePass, setFacePass] = useState<FaceVerificationAudit | null>(
    () => externalPass || readStoredFacePass()
  );
  const [capturedPortrait, setCapturedPortrait] = useState<string | undefined>(undefined);
  const [isFaceModalOpen, setIsFaceModalOpen] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [isClearingData, setIsClearingData] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(() => readStoredCooldownSeconds());

  // Sync with parent Hero biometric pass if verified or cleared elsewhere
  useEffect(() => {
    if (externalPass !== undefined) {
      setFacePass(externalPass);
    }
  }, [externalPass]);

  // Live countdown ticker when 10-minute cooldown is active
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          try {
            localStorage.removeItem(COOLDOWN_STORAGE_KEY);
          } catch {}
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const openFaceVerification = useCallback(() => {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsFaceModalOpen(true);
  }, []);

  const closeFaceVerification = useCallback(() => {
    setIsFaceModalOpen(false);
  }, []);

  const downloadVerifiedCv = useCallback(
    async (
      onAnnounce?: (msg: string) => void,
      overrideFaceCapture?: string,
      overrideAudit?: FaceVerificationAudit
    ) => {
      const activePass = overrideAudit || facePass || readStoredFacePass();
      if (!activePass || !activePass.verificationToken) {
        setErrorMessage('Please complete quick human Face Verification first to unlock the PDF.');
        setIsFaceModalOpen(true);
        return false;
      }

      if (activePass.expiresAt && Date.now() > activePass.expiresAt) {
        try {
          sessionStorage.removeItem(VERIFIED_PASS_STORAGE_KEY);
        } catch {}
        setFacePass(null);
        onPassChanged?.(null);
        setErrorMessage('Your biometric verification pass expired. Please run a quick fresh face scan.');
        setIsFaceModalOpen(true);
        return false;
      }

      const rateLimitMs = FEATURE_FLAGS.cvRateLimitMinutes * 60 * 1000;
      const storedRemaining = readStoredCooldownSeconds();
      if (storedRemaining > 0) {
        setCooldownSeconds(storedRemaining);
        const mins = Math.floor(storedRemaining / 60);
        const secs = storedRemaining % 60;
        setErrorMessage(
          `Rate limit active: Downloads are limited to once every ${FEATURE_FLAGS.cvRateLimitMinutes} minutes. Please wait ${mins}m ${secs}s.`
        );
        return false;
      }

      setErrorMessage(null);
      setStatusMessage(null);
      setIsDownloading(true);

      try {
        const currentFbUser = auth.currentUser;

        // Also check signed-in account Firestore cooldown if signed in
        if (currentFbUser) {
          try {
            const recentQuery = query(
              collection(db, 'downloads'),
              where('uid', '==', currentFbUser.uid),
              limit(10)
            );
            const recentSnap = await getDocs(recentQuery);
            const nowMs = Date.now();
            let newestMs = 0;
            recentSnap.forEach((docSnap) => {
              const ts = Number(docSnap.data()?.timestampMs || 0);
              if (ts > newestMs) newestMs = ts;
            });
            if (newestMs > 0 && nowMs - newestMs < rateLimitMs) {
              const remainingSec = Math.max(1, Math.ceil((rateLimitMs - (nowMs - newestMs)) / 1000));
              setCooldownSeconds(remainingSec);
              localStorage.setItem(COOLDOWN_STORAGE_KEY, String(nowMs + remainingSec * 1000));
              const mins = Math.floor(remainingSec / 60);
              const secs = remainingSec % 60;
              setErrorMessage(
                `Rate limit active: Downloads are limited to once every ${FEATURE_FLAGS.cvRateLimitMinutes} minutes. Please wait ${mins}m ${secs}s.`
              );
              return false;
            }
          } catch (rateErr) {
            console.warn('Rate-limit check note:', rateErr);
          }
        }

        const targetFileName = settings.cvFileName || getFormattedCvFilename();
        const docUniqueId = generateUniqueCvDocId();
        const activeFaceCapture = overrideFaceCapture || capturedPortrait;

        const telemetryPayload = await collectComprehensiveClientTelemetry().catch(() => ({}));
        const enrichedTelemetry = {
          ...telemetryPayload,
          biometricAudit: activePass,
        };

        // 1. Check Firebase Storage for admin-uploaded custom CV PDF first
        let storageDownloadUrl: string | null = null;
        try {
          const cvRef = ref(storage, settings.cvFilePath || 'cv/Mahbubur-Rahman-Shahin-CV.pdf');
          storageDownloadUrl = await getDownloadURL(cvRef);
        } catch {
          storageDownloadUrl = null;
        }

        // 2. Log signed-in user's verified download to Firestore downloads collection (if signed in)
        if (currentFbUser && currentFbUser.email) {
          const nowIso = new Date().toISOString();
          const nowEpoch = Date.now();
          const downloadDocId = `dl_${currentFbUser.uid.slice(0, 16)}_${nowEpoch.toString(36)}`;
          const logPayload: Record<string, unknown> = {
            uid: currentFbUser.uid,
            name: (currentFbUser.displayName || currentFbUser.email.split('@')[0] || 'Verified Visitor').slice(0, 100),
            email: currentFbUser.email.slice(0, 128),
            provider: 'face_biometric',
            fileName: targetFileName.slice(0, 128),
            referrer: (document.referrer || window.location.pathname || 'direct').slice(0, 256),
            timestamp: nowIso,
            timestampMs: nowEpoch,
          };
          if (activePass.verificationId) {
            logPayload.verificationId = activePass.verificationId.slice(0, 128);
          }
          if (typeof activePass.confidence === 'number') {
            logPayload.confidence = Math.min(100, Math.max(0, Math.round(activePass.confidence)));
          }

          try {
            await setDoc(doc(db, 'downloads', downloadDocId), logPayload);
          } catch (logErr) {
            if (logErr instanceof Error && logErr.message.toLowerCase().includes('permission')) {
              handleFirestoreError(logErr, OperationType.CREATE, `downloads/${downloadDocId}`);
            }
            console.warn('Non-fatal download log write note:', logErr);
          }
        }

        if (onAnnounce) {
          onAnnounce(
            `Face verification confirmed at ${activePass.confidence}% confidence. Preparing Mahbubur Rahman Shahin's executive CV PDF.`
          );
        }

        // 3. Deliver PDF (Storage custom PDF first, otherwise server watermarked executive CV PDF -> jsPDF fallback)
        if (storageDownloadUrl) {
          fetch('/api/notify-cv-download', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              filename: targetFileName,
              docUniqueId,
              telemetry: enrichedTelemetry,
              faceCapture: activeFaceCapture,
            }),
          }).catch(() => {});

          const anchor = document.createElement('a');
          anchor.href = storageDownloadUrl;
          anchor.download = targetFileName;
          anchor.rel = 'noopener noreferrer';
          document.body.appendChild(anchor);
          anchor.click();
          document.body.removeChild(anchor);
        } else {
          const watermark: CvWatermarkConfig = {
            enabled: true,
            text: `VERIFIED FACE PASS · ${activePass.verificationId || 'BIOMETRIC'} (${activePass.confidence}%)`,
            tone: 'subtle-gold',
            position: 'diagonal-center',
          };
          let backendSucceeded = false;

          try {
            const pdfRes = await fetch('/api/generate-cv-pdf', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                profile,
                watermark,
                docUniqueId,
                faceCapture: activeFaceCapture,
                telemetry: enrichedTelemetry,
              }),
            });
            if (pdfRes.ok && pdfRes.headers.get('content-type')?.includes('application/pdf')) {
              const blob = await pdfRes.blob();
              const objectUrl = window.URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = objectUrl;
              link.download = targetFileName;
              document.body.appendChild(link);
              link.click();
              window.URL.revokeObjectURL(objectUrl);
              document.body.removeChild(link);
              backendSucceeded = true;
            }
          } catch {
            backendSucceeded = false;
          }

          if (!backendSucceeded) {
            fetch('/api/notify-cv-download', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                filename: targetFileName,
                docUniqueId,
                telemetry: enrichedTelemetry,
                faceCapture: activeFaceCapture,
              }),
            }).catch(() => {});

            const { doc: pdfDoc } = await generateMrsCvPdf(profile, watermark, docUniqueId);
            pdfDoc.save(targetFileName);
          }
        }

        const cooldownSec = FEATURE_FLAGS.cvRateLimitMinutes * 60;
        setCooldownSeconds(cooldownSec);
        try {
          localStorage.setItem(COOLDOWN_STORAGE_KEY, String(Date.now() + cooldownSec * 1000));
        } catch {}

        setStatusMessage(
          `Verified CV download started (${targetFileName} · Document ID ${docUniqueId}).`
        );
        return true;
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to prepare your CV download right now.'
        );
        return false;
      } finally {
        setIsDownloading(false);
      }
    },
    [capturedPortrait, facePass, onPassChanged, profile, settings]
  );

  const handleFaceVerified = useCallback(
    (
      faceCapture?: string,
      audit?: FaceVerificationAudit,
      autoDownload = true,
      onAnnounce?: (msg: string) => void
    ) => {
      if (faceCapture) {
        setCapturedPortrait(faceCapture);
      }
      if (audit) {
        setFacePass(audit);
        onPassChanged?.(audit);
      }
      setIsFaceModalOpen(false);
      setStatusMessage(
        audit
          ? `Face verified (${audit.confidence}% confidence · Pass ${audit.verificationId || 'ACTIVE'}).`
          : 'Human face verification confirmed.'
      );
      if (autoDownload && audit) {
        downloadVerifiedCv(onAnnounce, faceCapture, audit);
      }
    },
    [downloadVerifiedCv, onPassChanged]
  );

  const clearPassAndData = useCallback(async () => {
    setIsClearingData(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      try {
        sessionStorage.removeItem(VERIFIED_PASS_STORAGE_KEY);
      } catch {}
      setCapturedPortrait(undefined);
      setFacePass(null);
      onPassChanged?.(null);

      // Also erase signed-in visitor's Firestore download logs if signed in
      const currentFbUser = auth.currentUser;
      if (currentFbUser) {
        const q = query(
          collection(db, 'downloads'),
          where('uid', '==', currentFbUser.uid),
          limit(50)
        );
        const snap = await getDocs(q);
        for (const docSnap of snap.docs) {
          await deleteDoc(doc(db, 'downloads', docSnap.id));
        }
      }

      setStatusMessage(
        'Your active Face Verification pass and local download records have been cleared.'
      );
      return true;
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to clear verification data.');
      return false;
    } finally {
      setIsClearingData(false);
    }
  }, [onPassChanged]);

  return {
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
  };
}
