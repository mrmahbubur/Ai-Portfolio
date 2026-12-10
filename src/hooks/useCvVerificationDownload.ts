import { useState, useEffect, useCallback } from 'react';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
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
  facebookAuthProvider,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { FEATURE_FLAGS, SiteSettingsData } from '../data/portfolioConfig';
import { BioProfile, CvWatermarkConfig } from '../types';
import { generateMrsCvPdf, getFormattedCvFilename } from '../utils/cvPdfGenerator';
import { generateUniqueCvDocId } from '../utils/cvTracking';
import { sanitizeEmailInput, sanitizeSingleLineText } from '../utils/inputSanitization';

const EMAIL_LINK_STORAGE_KEY = 'mrs_cv_email_link_address';

export interface VerifiedVisitorInfo {
  uid: string;
  name: string;
  email: string;
  photoURL: string | null;
  providerId: string;
  facebookUserId?: string;
}

export function formatVerificationAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const msg = err instanceof Error ? err.message : String(err || '');

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Facebook sign-in window was closed before finishing. Click "Verify with Facebook" when ready to continue.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Facebook login popup. Please allow popups for this site and click "Verify with Facebook" again.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in window was already open. Please use the active popup or try again.';
    case 'auth/account-exists-with-different-credential':
      return 'This email is already associated with Google or Email sign-in. Please sign in using your existing account method or use a different email address.';
    case 'auth/operation-not-allowed':
      return 'Facebook sign-in is not yet enabled in Firebase Authentication Console. Check the setup instructions to enable Facebook provider.';
    case 'auth/network-request-failed':
      return 'Network connection interrupted during verification. Please check your connection and try again.';
    case 'auth/missing-email':
      return 'Facebook did not return an email address for your account. Please grant email permission or verify with a different Facebook account.';
    default:
      if (msg.toLowerCase().includes('email')) {
        return msg;
      }
      return msg || 'Verification could not be completed. Please try again.';
  }
}

function extractVisitorInfo(user: User | null): VerifiedVisitorInfo | null {
  if (!user) return null;
  const fbProfile = user.providerData?.find((p) => p.providerId === 'facebook.com');
  const providerId = fbProfile?.providerId || user.providerData?.[0]?.providerId || 'facebook.com';
  const email = user.email || fbProfile?.email || '';
  if (!email) return null;
  const name =
    user.displayName ||
    fbProfile?.displayName ||
    email.split('@')[0] ||
    'Verified Visitor';
  return {
    uid: user.uid,
    name: sanitizeSingleLineText(name, 100) || 'Verified Visitor',
    email: sanitizeEmailInput(email, 128),
    photoURL: user.photoURL || fbProfile?.photoURL || null,
    providerId,
    facebookUserId: fbProfile?.uid || undefined,
  };
}

export function useCvVerificationDownload(settings: SiteSettingsData, profile: BioProfile) {
  const [visitor, setVisitor] = useState<VerifiedVisitorInfo | null>(() =>
    extractVisitorInfo(auth.currentUser)
  );
  const [missingEmailNotice, setMissingEmailNotice] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [isDeletingData, setIsDeletingData] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);

  // Sync Firebase Auth visitor state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (!fbUser) {
        setVisitor(null);
        setMissingEmailNotice(false);
        return;
      }
      const extracted = extractVisitorInfo(fbUser);
      if (!extracted) {
        setVisitor(null);
        setMissingEmailNotice(true);
      } else {
        setMissingEmailNotice(false);
        setVisitor(extracted);
      }
    });
    return () => unsubscribe();
  }, []);

  // Complete optional email-link verification if redirected back
  useEffect(() => {
    if (!FEATURE_FLAGS.enableEmailLinkFallback || typeof window === 'undefined') return;
    if (isSignInWithEmailLink(auth, window.location.href)) {
      const savedEmail = localStorage.getItem(EMAIL_LINK_STORAGE_KEY) || '';
      if (savedEmail) {
        setIsVerifying(true);
        signInWithEmailLink(auth, savedEmail, window.location.href)
          .then(() => {
            localStorage.removeItem(EMAIL_LINK_STORAGE_KEY);
            window.history.replaceState({}, '', window.location.pathname);
            setStatusMessage('Email verified. You may now download the CV.');
          })
          .catch((err) => {
            setErrorMessage(formatVerificationAuthError(err));
          })
          .finally(() => setIsVerifying(false));
      }
    }
  }, []);

  // Live countdown ticker when rate-limited
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const verifyWithFacebook = useCallback(async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setMissingEmailNotice(false);
    setIsVerifying(true);
    try {
      const result = await signInWithPopup(auth, facebookAuthProvider);
      const info = extractVisitorInfo(result.user);
      if (!info) {
        setMissingEmailNotice(true);
        setErrorMessage(
          'Your Facebook account did not share an email address. Email permission is required to unlock CV downloads.'
        );
        return null;
      }
      setVisitor(info);
      setStatusMessage(`Verified via Facebook as ${info.name}. Click "Download CV (PDF)" below.`);
      return info;
    } catch (err) {
      setErrorMessage(formatVerificationAuthError(err));
      return null;
    } finally {
      setIsVerifying(false);
    }
  }, []);

  const requestEmailLinkVerification = useCallback(async (emailAddress: string) => {
    if (!FEATURE_FLAGS.enableEmailLinkFallback) return false;
    const cleanEmail = sanitizeEmailInput(emailAddress, 128);
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return false;
    }
    setIsVerifying(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await sendSignInLinkToEmail(auth, cleanEmail, {
        url: window.location.href,
        handleCodeInApp: true,
      });
      localStorage.setItem(EMAIL_LINK_STORAGE_KEY, cleanEmail);
      setStatusMessage(`Verification link sent to ${cleanEmail}. Check your inbox to unlock download.`);
      return true;
    } catch (err) {
      setErrorMessage(formatVerificationAuthError(err));
      return false;
    } finally {
      setIsVerifying(false);
    }
  }, []);

  const downloadVerifiedCv = useCallback(
    async (onAnnounce?: (msg: string) => void) => {
      const currentFbUser = auth.currentUser;
      const activeVisitor = extractVisitorInfo(currentFbUser);

      if (!currentFbUser || !activeVisitor) {
        setErrorMessage('Please verify your account first before downloading.');
        return false;
      }

      setErrorMessage(null);
      setStatusMessage(null);
      setIsDownloading(true);

      try {
        // 1. Check 10-minute per-account rate limit in Firestore (single-field query to avoid composite index requirements)
        const rateLimitMs = FEATURE_FLAGS.cvRateLimitMinutes * 60 * 1000;
        const recentQuery = query(
          collection(db, 'downloads'),
          where('uid', '==', currentFbUser.uid),
          limit(10)
        );
        try {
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
            const mins = Math.floor(remainingSec / 60);
            const secs = remainingSec % 60;
            setErrorMessage(
              `Rate limit active: For security, downloads are limited to once every ${FEATURE_FLAGS.cvRateLimitMinutes} minutes per account. Please wait ${mins}m ${secs}s.`
            );
            return false;
          }
        } catch (rateErr) {
          console.warn('Rate-limit query check note:', rateErr);
        }

        const targetFileName = settings.cvFileName || getFormattedCvFilename();
        let storageDownloadUrl: string | null = null;

        // 2. Try Firebase Storage first (for admin-uploaded private/authenticated CV PDF)
        try {
          const cvRef = ref(storage, settings.cvFilePath || 'cv/Mahbubur-Rahman-Shahin-CV.pdf');
          storageDownloadUrl = await getDownloadURL(cvRef);
        } catch {
          storageDownloadUrl = null;
        }

        // 3. Log verified download to Firestore downloads collection
        const nowIso = new Date().toISOString();
        const nowEpoch = Date.now();
        const downloadDocId = `dl_${currentFbUser.uid.slice(0, 16)}_${nowEpoch.toString(36)}`;
        const providerClean =
          activeVisitor.providerId === 'facebook.com' ||
          activeVisitor.providerId === 'google.com' ||
          activeVisitor.providerId === 'emailLink'
            ? activeVisitor.providerId
            : 'facebook.com';

        const logPayload: Record<string, unknown> = {
          uid: currentFbUser.uid,
          name: activeVisitor.name.slice(0, 100),
          email: activeVisitor.email.slice(0, 128),
          provider: providerClean,
          fileName: targetFileName.slice(0, 128),
          referrer: (document.referrer || window.location.pathname || 'direct').slice(0, 256),
          timestamp: nowIso,
          timestampMs: nowEpoch,
        };
        if (activeVisitor.facebookUserId) {
          logPayload.facebookUserId = activeVisitor.facebookUserId.slice(0, 128);
        }

        try {
          await setDoc(doc(db, 'downloads', downloadDocId), logPayload);
        } catch (logErr) {
          if (logErr instanceof Error && logErr.message.toLowerCase().includes('permission')) {
            handleFirestoreError(logErr, OperationType.CREATE, `downloads/${downloadDocId}`);
          }
          console.warn('Non-fatal download log write note:', logErr);
        }

        if (onAnnounce) {
          onAnnounce(
            `Preparing and downloading Mahbubur Rahman Shahin's verified CV PDF for ${activeVisitor.name}.`
          );
        }

        // 4. Trigger actual file download (Storage URL first, server/jsPDF executive resume fallback second)
        if (storageDownloadUrl) {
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
            text: `VERIFIED DOWNLOAD · ${activeVisitor.email.toUpperCase()}`,
            tone: 'subtle-gold',
            position: 'diagonal-center',
          };
          const docId = generateUniqueCvDocId();
          let backendSucceeded = false;

          try {
            const pdfRes = await fetch('/api/generate-cv-pdf', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                profile,
                watermark,
                docUniqueId: docId,
                telemetry: {
                  verifiedBy: activeVisitor.providerId,
                  verifiedEmail: activeVisitor.email,
                  verifiedName: activeVisitor.name,
                },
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
            const { doc: pdfDoc } = await generateMrsCvPdf(profile, watermark, docId);
            pdfDoc.save(targetFileName);
          }
        }

        setCooldownSeconds(FEATURE_FLAGS.cvRateLimitMinutes * 60);
        setStatusMessage(`Download started (${targetFileName}).`);
        return true;
      } catch (err) {
        setErrorMessage(formatVerificationAuthError(err));
        return false;
      } finally {
        setIsDownloading(false);
      }
    },
    [profile, settings]
  );

  const signOutVisitor = useCallback(async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await signOut(auth);
      setVisitor(null);
      setStatusMessage('Signed out cleanly.');
    } catch (err) {
      setErrorMessage(formatVerificationAuthError(err));
    }
  }, []);

  const deleteMyData = useCallback(async () => {
    const currentFbUser = auth.currentUser;
    if (!currentFbUser) {
      setErrorMessage('Sign in first so we can locate and delete your records.');
      return false;
    }

    setIsDeletingData(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      // 1. Delete visitor's CV download logs
      const q = query(
        collection(db, 'downloads'),
        where('uid', '==', currentFbUser.uid),
        limit(50)
      );
      const snap = await getDocs(q);
      for (const docSnap of snap.docs) {
        await deleteDoc(doc(db, 'downloads', docSnap.id));
      }

      // 2. Delete user profile / subscriber document matching uid if present
      await deleteDoc(doc(db, 'subscribers', currentFbUser.uid)).catch(() => {});
      await deleteDoc(doc(db, 'users', currentFbUser.uid)).catch(() => {});

      await signOut(auth);
      setVisitor(null);
      setCooldownSeconds(0);
      setStatusMessage(
        'Your CV download records and associated verification profile have been permanently deleted, and you are signed out.'
      );
      return true;
    } catch (err) {
      setErrorMessage(formatVerificationAuthError(err));
      return false;
    } finally {
      setIsDeletingData(false);
    }
  }, []);

  return {
    visitor,
    missingEmailNotice,
    isVerifying,
    isDownloading,
    isDeletingData,
    statusMessage,
    errorMessage,
    cooldownSeconds,
    emailLinkEnabled: FEATURE_FLAGS.enableEmailLinkFallback,
    verifyWithFacebook,
    requestEmailLinkVerification,
    downloadVerifiedCv,
    signOutVisitor,
    deleteMyData,
  };
}
