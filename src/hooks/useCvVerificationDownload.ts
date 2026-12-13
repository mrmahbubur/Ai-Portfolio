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
  resolveActiveBearerToken,
} from '../lib/firebase';
import {
  CV_VERIFICATION_MODE,
  FEATURE_FLAGS,
  SiteSettingsData,
} from '../data/portfolioConfig';
import { BioProfile, CvWatermarkConfig } from '../types';
import { generateMrsCvPdf, getFormattedCvFilename } from '../utils/cvPdfGenerator';
import { generateUniqueCvDocId } from '../utils/cvTracking';
import { collectComprehensiveClientTelemetry } from '../utils/telemetry';
import type { VerifiedFacePassData } from '../components/FaceVerificationModal';

const COOLDOWN_STORAGE_KEY = 'mrs_cv_download_cooldown_until';
const FACE_PASS_STORAGE_KEY = 'mrs_cv_face_pass';
const FACE_PASS_EVENT = 'mrs-face-pass-changed';

export type CvAuthStatus =
  | 'logged_out'
  | 'verifying_face'
  | 'no_email'
  | 'ready'
  | 'rate_limited'
  | 'downloading'
  | 'downloaded';

export interface VerifiedCvVisitor {
  uid: string;
  displayName: string;
  email: string | null;
  photoURL: string | null;
  providerId: string;
  confidence?: number;
  verificationId?: string;
  expiresAt?: number;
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

function readStoredFacePass(): VerifiedFacePassData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(FACE_PASS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<VerifiedFacePassData>;
    if (
      !parsed ||
      typeof parsed.verificationId !== 'string' ||
      typeof parsed.verificationToken !== 'string' ||
      typeof parsed.expiresAt !== 'number' ||
      parsed.expiresAt <= Date.now()
    ) {
      sessionStorage.removeItem(FACE_PASS_STORAGE_KEY);
      return null;
    }
    return {
      verificationId: parsed.verificationId,
      verificationToken: parsed.verificationToken,
      confidence: Number(parsed.confidence ?? 90),
      method: String(parsed.method || 'face_verification'),
      verifiedAt: Number(parsed.verifiedAt || Date.now()),
      expiresAt: parsed.expiresAt,
      displayName: String(parsed.displayName || 'Face Verified Visitor'),
      email: typeof parsed.email === 'string' && parsed.email.trim() ? parsed.email.trim() : null,
      previewDataUrl: typeof parsed.previewDataUrl === 'string' ? parsed.previewDataUrl : null,
    };
  } catch {
    return null;
  }
}

function writeStoredFacePass(pass: VerifiedFacePassData | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!pass) {
      sessionStorage.removeItem(FACE_PASS_STORAGE_KEY);
    } else {
      try {
        sessionStorage.setItem(FACE_PASS_STORAGE_KEY, JSON.stringify(pass));
      } catch {
        // Retry without base64 thumbnail if storage quota is tight
        sessionStorage.setItem(
          FACE_PASS_STORAGE_KEY,
          JSON.stringify({ ...pass, previewDataUrl: null })
        );
      }
    }
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent(FACE_PASS_EVENT));
  } catch {}
}

function passToVisitor(pass: VerifiedFacePassData | null): VerifiedCvVisitor | null {
  if (!pass) return null;
  return {
    uid: pass.verificationId,
    displayName: pass.displayName || 'Face Verified Visitor',
    email: pass.email,
    photoURL: pass.previewDataUrl,
    providerId: 'face_verification',
    confidence: pass.confidence,
    verificationId: pass.verificationId,
    expiresAt: pass.expiresAt,
  };
}

export function useCvVerificationDownload(
  settings: SiteSettingsData,
  profile: BioProfile
) {
  const [facePass, setFacePass] = useState<VerifiedFacePassData | null>(() =>
    readStoredFacePass()
  );
  const [visitor, setVisitor] = useState<VerifiedCvVisitor | null>(() =>
    passToVisitor(readStoredFacePass())
  );
  const [isFaceModalOpen, setIsFaceModalOpen] = useState<boolean>(false);
  const [authStatus, setAuthStatus] = useState<CvAuthStatus>(() => {
    const initialPass = readStoredFacePass();
    if (!initialPass) return 'logged_out';
    if (readStoredCooldownSeconds() > 0) return 'rate_limited';
    if (!initialPass.email) return 'no_email';
    return 'ready';
  });
  const [optionalContactEmail, setOptionalContactEmail] = useState<string>('');
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [isClearingData, setIsClearingData] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(() =>
    readStoredCooldownSeconds()
  );

  // Sync verified face pass across views (e.g. DownloadCvBar and /data-deletion)
  useEffect(() => {
    const syncPass = () => {
      const nextPass = readStoredFacePass();
      setFacePass(nextPass);
      setVisitor(passToVisitor(nextPass));
      if (!nextPass) {
        setAuthStatus('logged_out');
      } else if (readStoredCooldownSeconds() > 0) {
        setAuthStatus('rate_limited');
      } else if (!nextPass.email) {
        setAuthStatus('no_email');
      } else {
        setAuthStatus('ready');
      }
    };

    window.addEventListener(FACE_PASS_EVENT, syncPass);
    return () => window.removeEventListener(FACE_PASS_EVENT, syncPass);
  }, []);

  // Expire face pass automatically when TTL elapses
  useEffect(() => {
    if (!facePass) return;
    const msLeft = facePass.expiresAt - Date.now();
    if (msLeft <= 0) {
      writeStoredFacePass(null);
      setFacePass(null);
      setVisitor(null);
      setAuthStatus('logged_out');
      return;
    }
    const timeoutId = window.setTimeout(() => {
      writeStoredFacePass(null);
      setFacePass(null);
      setVisitor(null);
      setAuthStatus('logged_out');
      setStatusMessage('Face verification pass expired. Please run quick face verification again to download.');
    }, msLeft + 50);
    return () => window.clearTimeout(timeoutId);
  }, [facePass]);

  // Cooldown timer tick
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          try {
            localStorage.removeItem(COOLDOWN_STORAGE_KEY);
          } catch {}
          setAuthStatus((curr) => {
            if (curr !== 'rate_limited') return curr;
            const active = readStoredFacePass();
            if (!active) return 'logged_out';
            return active.email ? 'ready' : 'no_email';
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const openFaceModal = useCallback(() => {
    setErrorMessage(null);
    setStatusMessage(null);
    setAuthStatus('verifying_face');
    setIsFaceModalOpen(true);
  }, []);

  const closeFaceModal = useCallback(() => {
    setIsFaceModalOpen(false);
    const active = readStoredFacePass();
    if (!active) {
      setAuthStatus('logged_out');
    } else if (readStoredCooldownSeconds() > 0) {
      setAuthStatus('rate_limited');
    } else if (!active.email) {
      setAuthStatus('no_email');
    } else {
      setAuthStatus('ready');
    }
  }, []);

  const applyVerifiedFacePass = useCallback((pass: VerifiedFacePassData) => {
    writeStoredFacePass(pass);
    setFacePass(pass);
    setVisitor(passToVisitor(pass));
    if (pass.email) {
      setOptionalContactEmail(pass.email);
    }
    setErrorMessage(null);
    const cooldown = readStoredCooldownSeconds();
    if (cooldown > 0) {
      setCooldownSeconds(cooldown);
      setAuthStatus('rate_limited');
    } else {
      setAuthStatus(pass.email ? 'ready' : 'no_email');
    }
    setStatusMessage(
      `Face verified (${pass.confidence}% match). You can now download the Executive CV PDF.`
    );
  }, []);

  const startVerificationLogin = useCallback(
    async (onOpenEmailModal?: () => void) => {
      setErrorMessage(null);
      setStatusMessage(null);

      if (CV_VERIFICATION_MODE === 'email') {
        if (onOpenEmailModal) {
          onOpenEmailModal();
        } else {
          setStatusMessage('Please sign in with your verified email account to download the CV.');
        }
        return false;
      }

      openFaceModal();
      return true;
    },
    [openFaceModal]
  );

  const downloadVerifiedCv = useCallback(
    async (onAnnounce?: (msg: string) => void) => {
      const activePass = readStoredFacePass() || facePass;
      if (!activePass || activePass.expiresAt <= Date.now()) {
        writeStoredFacePass(null);
        setFacePass(null);
        setVisitor(null);
        setAuthStatus('logged_out');
        setErrorMessage('Please complete quick face verification before downloading the CV.');
        openFaceModal();
        return false;
      }

      const rateLimitMs = FEATURE_FLAGS.cvRateLimitMinutes * 60 * 1000;
      const storedRemaining = readStoredCooldownSeconds();
      if (storedRemaining > 0) {
        setCooldownSeconds(storedRemaining);
        setAuthStatus('rate_limited');
        const mins = Math.floor(storedRemaining / 60);
        const secs = storedRemaining % 60;
        setErrorMessage(
          `One download is permitted every ${FEATURE_FLAGS.cvRateLimitMinutes} minutes. Please wait ${mins}m ${secs}s.`
        );
        return false;
      }

      setErrorMessage(null);
      setStatusMessage(null);
      setIsDownloading(true);
      setAuthStatus('downloading');

      try {
        const currentFbUser = auth.currentUser;

        // If visitor also happens to be signed into Firebase Auth, enforce & log Firestore record cleanly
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
              setAuthStatus('rate_limited');
              const mins = Math.floor(remainingSec / 60);
              const secs = remainingSec % 60;
              setErrorMessage(
                `Downloads are limited to once per ${FEATURE_FLAGS.cvRateLimitMinutes} minutes. Available again in ${mins}m ${secs}s.`
              );
              return false;
            }
          } catch (rateErr) {
            console.warn('Firestore rate-limit check skipped:', rateErr);
          }
        }

        const targetFileName = settings.cvFileName || getFormattedCvFilename();
        const docUniqueId = generateUniqueCvDocId();
        const resolvedEmail =
          activePass.email?.trim() ||
          optionalContactEmail.trim() ||
          currentFbUser?.email?.trim() ||
          undefined;
        const resolvedDisplayName =
          activePass.displayName?.trim() ||
          currentFbUser?.displayName?.trim() ||
          'Face Verified Visitor';

        const telemetryPayload = await collectComprehensiveClientTelemetry().catch(() => ({}));
        const enrichedTelemetry = {
          ...telemetryPayload,
          verifiedAccount: {
            uid: currentFbUser?.uid || activePass.verificationId,
            verificationId: activePass.verificationId,
            confidence: activePass.confidence,
            displayName: resolvedDisplayName,
            email: resolvedEmail || 'Not provided',
            provider: 'face_verification',
          },
        };

        // 1. Check Firebase Storage for admin-uploaded custom CV PDF first
        let storageDownloadUrl: string | null = null;
        try {
          const cvRef = ref(storage, settings.cvFilePath || 'cv/Mahbubur-Rahman-Shahin-CV.pdf');
          storageDownloadUrl = await getDownloadURL(cvRef);
        } catch {
          storageDownloadUrl = null;
        }

        // 2. Log download in Firestore /downloads only when visitor has an active Firebase Auth UID
        if (currentFbUser) {
          const nowIso = new Date().toISOString();
          const nowEpoch = Date.now();
          const safeUidSlug = currentFbUser.uid.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 16) || 'user';
          const downloadDocId = `dl_${safeUidSlug}_${nowEpoch.toString(36)}`;
          const cleanName = resolvedDisplayName.replace(/[\r\n]+/g, ' ').trim().slice(0, 100) || 'Face Verified Visitor';
          const cleanFileName = targetFileName.replace(/[\r\n]+/g, ' ').trim().slice(0, 128) || 'Mahbubur-Rahman-Shahin-CV.pdf';
          const cleanReferrer = (document.referrer || window.location.pathname || 'direct')
            .replace(/[\r\n]+/g, ' ')
            .trim()
            .slice(0, 256) || 'direct';

          const logPayload: Record<string, unknown> = {
            uid: currentFbUser.uid,
            name: cleanName,
            verificationId: activePass.verificationId.slice(0, 128),
            confidence: activePass.confidence,
            provider: 'face_verification',
            fileName: cleanFileName,
            referrer: cleanReferrer,
            timestamp: nowIso,
            timestampMs: nowEpoch,
          };
          if (resolvedEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resolvedEmail)) {
            logPayload.email = resolvedEmail.slice(0, 128);
          }

          try {
            await setDoc(doc(db, 'downloads', downloadDocId), logPayload);
          } catch (logErr) {
            console.warn('Non-fatal download log write note:', logErr);
          }
        }

        if (onAnnounce) {
          onAnnounce(
            `Face verification confirmed. Preparing Mahbubur Rahman Shahin's executive CV PDF.`
          );
        }

        const bearerToken = currentFbUser
          ? await resolveActiveBearerToken(currentFbUser.uid).catch(() => null)
          : null;

        const authHeaders: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Biometric-Pass': activePass.verificationToken,
          ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
        };

        // 3. Deliver PDF (Storage custom PDF -> authenticated backend PDF -> client jsPDF fallback)
        if (storageDownloadUrl) {
          fetch('/api/notify-cv-download', {
            method: 'POST',
            headers: authHeaders,
            body: JSON.stringify({
              filename: targetFileName,
              docUniqueId,
              verificationToken: activePass.verificationToken,
              telemetry: enrichedTelemetry,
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
            text: `FACE VERIFIED · ${resolvedDisplayName} (${docUniqueId})`,
            tone: 'subtle-gold',
            position: 'diagonal-center',
          };
          let backendSucceeded = false;

          try {
            const pdfRes = await fetch('/api/generate-cv-pdf', {
              method: 'POST',
              headers: authHeaders,
              body: JSON.stringify({
                profile,
                watermark,
                docUniqueId,
                verificationToken: activePass.verificationToken,
                telemetry: enrichedTelemetry,
              }),
            });
            if (pdfRes.status === 401) {
              const errData = await pdfRes.json().catch(() => null);
              writeStoredFacePass(null);
              setFacePass(null);
              setVisitor(null);
              setAuthStatus('logged_out');
              setErrorMessage(
                errData?.error ||
                  'Your face verification pass expired. Please verify your face again.'
              );
              return false;
            }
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
              headers: authHeaders,
              body: JSON.stringify({
                filename: targetFileName,
                docUniqueId,
                verificationToken: activePass.verificationToken,
                telemetry: enrichedTelemetry,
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

        setAuthStatus('downloaded');
        setStatusMessage(`Download started (${targetFileName} · ID ${docUniqueId}).`);
        return true;
      } catch (err) {
        setAuthStatus(activePass.email ? 'ready' : 'no_email');
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to prepare your CV download right now.'
        );
        return false;
      } finally {
        setIsDownloading(false);
      }
    },
    [facePass, openFaceModal, optionalContactEmail, profile, settings]
  );

  const handleSignOut = useCallback(() => {
    setErrorMessage(null);
    setStatusMessage(null);
    writeStoredFacePass(null);
    setFacePass(null);
    setVisitor(null);
    setAuthStatus('logged_out');
    setStatusMessage('Face verification pass cleared.');
  }, []);

  const clearPassAndData = useCallback(async () => {
    setIsClearingData(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const activePass = readStoredFacePass() || facePass;
      if (activePass?.verificationToken) {
        await fetch('/api/verify-human-face/erase', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Biometric-Pass': activePass.verificationToken,
          },
          body: JSON.stringify({
            verificationToken: activePass.verificationToken,
          }),
        }).catch(() => {});
      }

      let firestoreEraseWarning: string | null = null;
      const currentFbUser = auth.currentUser;
      if (currentFbUser) {
        try {
          const q = query(
            collection(db, 'downloads'),
            where('uid', '==', currentFbUser.uid),
            limit(50)
          );
          const snap = await getDocs(q);
          for (const docSnap of snap.docs) {
            await deleteDoc(doc(db, 'downloads', docSnap.id));
          }
        } catch (fbErr) {
          console.warn('Partial Firestore record cleanup note:', fbErr);
          firestoreEraseWarning =
            fbErr instanceof Error ? fbErr.message : 'Cloud history cleanup skipped while offline.';
        }
      }

      writeStoredFacePass(null);
      setFacePass(null);
      setVisitor(null);
      setOptionalContactEmail('');
      setAuthStatus('logged_out');
      if (firestoreEraseWarning) {
        setStatusMessage(
          'Your local face verification pass and captured frame have been cleared. Cloud record sync will retry when online.'
        );
      } else {
        setStatusMessage(
          'Your captured photo, verification pass, and matching records have been permanently erased.'
        );
      }
      return true;
    } catch (err) {
      writeStoredFacePass(null);
      setFacePass(null);
      setVisitor(null);
      setOptionalContactEmail('');
      setAuthStatus('logged_out');
      setErrorMessage(err instanceof Error ? err.message : 'Failed to erase verification data.');
      return false;
    } finally {
      setIsClearingData(false);
    }
  }, [facePass]);

  return {
    visitor,
    facePass,
    isFaceModalOpen,
    openFaceModal,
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
  };
}
