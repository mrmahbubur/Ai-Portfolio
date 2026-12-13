import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Camera,
  Upload,
  ShieldCheck,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import { collectComprehensiveClientTelemetry } from '../utils/telemetry';
import { isValidEmailAddress, sanitizeEmailInput, sanitizeSingleLineText } from '../utils/inputSanitization';

export interface VerifiedFacePassData {
  verificationId: string;
  verificationToken: string;
  confidence: number;
  method: string;
  verifiedAt: number;
  expiresAt: number;
  displayName: string;
  email: string | null;
  previewDataUrl: string | null;
}

interface FaceVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (pass: VerifiedFacePassData) => void;
}

type VerificationTab = 'webcam' | 'upload';

interface ClientBiometricMetrics {
  meanLuma: number;
  lumaStdDev: number;
  skinRatio: number;
  centerFocusRatio: number;
  eyeBandContrast: number;
  frameDelta?: number;
  faceDetectedNative?: boolean;
  imageWidth: number;
  imageHeight: number;
}

const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const LIVENESS_CHALLENGE = 'Look directly at the camera and blink naturally';

async function detectNativeFacePresence(canvas: HTMLCanvasElement): Promise<boolean> {
  try {
    const FaceDetectorCtor = (window as unknown as { FaceDetector?: new (opts?: Record<string, unknown>) => { detect: (el: CanvasImageSource) => Promise<unknown[]> } }).FaceDetector;
    if (!FaceDetectorCtor) return false;
    const detector = new FaceDetectorCtor({ fastMode: true, maxDetectedFaces: 2 });
    const faces = await detector.detect(canvas);
    return Array.isArray(faces) && faces.length > 0;
  } catch {
    return false;
  }
}

function analyzeCanvasBiometrics(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): Omit<ClientBiometricMetrics, 'faceDetectedNative' | 'frameDelta'> {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const imgData = ctx.getImageData(0, 0, safeW, safeH).data;
  const totalPixels = safeW * safeH;
  const step = Math.max(1, Math.floor(totalPixels / 18000));

  let count = 0;
  let sumLuma = 0;
  let sumLumaSq = 0;
  let skinCount = 0;
  let centerSkinCount = 0;
  let centerPixels = 0;
  let upperEyeSum = 0;
  let upperEyeCount = 0;
  let lowerCheekSum = 0;
  let lowerCheekCount = 0;

  for (let idx = 0; idx < totalPixels; idx += step) {
    const p = idx * 4;
    const r = imgData[p];
    const g = imgData[p + 1];
    const b = imgData[p + 2];

    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
    const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

    sumLuma += y;
    sumLumaSq += y * y;
    count++;

    const isSkin =
      y > 35 &&
      y < 245 &&
      cb >= 75 &&
      cb <= 135 &&
      cr >= 130 &&
      cr <= 180;

    if (isSkin) skinCount++;

    const xCoord = idx % safeW;
    const yCoord = Math.floor(idx / safeW);
    const nx = xCoord / safeW;
    const ny = yCoord / safeH;

    if (nx >= 0.24 && nx <= 0.76 && ny >= 0.16 && ny <= 0.84) {
      centerPixels++;
      if (isSkin) centerSkinCount++;
      if (ny >= 0.28 && ny <= 0.46) {
        upperEyeSum += y;
        upperEyeCount++;
      } else if (ny >= 0.5 && ny <= 0.68) {
        lowerCheekSum += y;
        lowerCheekCount++;
      }
    }
  }

  const meanLuma = count > 0 ? sumLuma / count : 0;
  const variance = count > 0 ? Math.max(0, sumLumaSq / count - meanLuma * meanLuma) : 0;
  const lumaStdDev = Math.sqrt(variance);
  const skinRatio = count > 0 ? skinCount / count : 0;
  const centerFocusRatio = centerPixels > 0 ? centerSkinCount / centerPixels : 0;
  const upperMean = upperEyeCount > 0 ? upperEyeSum / upperEyeCount : meanLuma;
  const lowerMean = lowerCheekCount > 0 ? lowerCheekSum / lowerCheekCount : meanLuma;
  const eyeBandContrast = Math.abs(lowerMean - upperMean) + Math.min(20, lumaStdDev * 0.45);

  return {
    meanLuma: Number(meanLuma.toFixed(2)),
    lumaStdDev: Number(lumaStdDev.toFixed(2)),
    skinRatio: Number(skinRatio.toFixed(4)),
    centerFocusRatio: Number(centerFocusRatio.toFixed(4)),
    eyeBandContrast: Number(eyeBandContrast.toFixed(2)),
    imageWidth: safeW,
    imageHeight: safeH,
  };
}

function computeFrameLumaDelta(
  frameAData: Uint8ClampedArray,
  frameBData: Uint8ClampedArray
): number {
  const len = Math.min(frameAData.length, frameBData.length);
  if (len < 16) return 0;
  let diffSum = 0;
  let samples = 0;
  for (let i = 0; i < len; i += 16) {
    const lumaA = 0.299 * frameAData[i] + 0.587 * frameAData[i + 1] + 0.114 * frameAData[i + 2];
    const lumaB = 0.299 * frameBData[i] + 0.587 * frameBData[i + 1] + 0.114 * frameBData[i + 2];
    diffSum += Math.abs(lumaA - lumaB);
    samples++;
  }
  return samples > 0 ? Number((diffSum / samples).toFixed(2)) : 0;
}

export const FaceVerificationModal: React.FC<FaceVerificationModalProps> = ({
  isOpen,
  onClose,
  onVerified,
}) => {
  const [activeTab, setActiveTab] = useState<VerificationTab>('webcam');
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedMetrics, setUploadedMetrics] = useState<ClientBiometricMetrics | null>(null);

  const [isVerifying, setIsVerifying] = useState(false);
  const [scanStageText, setScanStageText] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraRequestIdRef = useRef<number>(0);

  const stopCamera = useCallback(() => {
    cameraRequestIdRef.current += 1;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {}
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
    setCameraStarting(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setCameraError(
        'Camera access is unavailable in this browser context. Please switch to Upload Portrait Photo.'
      );
      return;
    }

    stopCamera();
    const requestId = ++cameraRequestIdRef.current;
    setCameraStarting(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      if (requestId !== cameraRequestIdRef.current) {
        stream.getTracks().forEach((track) => {
          try {
            track.stop();
          } catch {}
        });
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      if (requestId !== cameraRequestIdRef.current) {
        stopCamera();
        return;
      }
      setCameraReady(true);
    } catch (err) {
      if (requestId !== cameraRequestIdRef.current) return;
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Camera permission was declined. Allow camera access or switch to Upload Portrait Photo.'
          : err instanceof Error && err.name === 'NotFoundError'
          ? 'No camera device detected on this device. Please use Upload Portrait Photo instead.'
          : 'Could not start live camera preview. You can switch to Upload Portrait Photo.';
      setCameraError(msg);
    } finally {
      if (requestId === cameraRequestIdRef.current) {
        setCameraStarting(false);
      }
    }
  }, [stopCamera]);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setErrorMsg(null);
      setSuccessMsg(null);
      setScanStageText(null);
      return;
    }
    if (activeTab === 'webcam') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab, startCamera, stopCamera]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isVerifying) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isVerifying, onClose]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const mime = file.type.toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.has(mime)) {
      setErrorMsg('Please select a JPEG, PNG, or WebP portrait image.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setErrorMsg('Selected image exceeds 8 MB. Please choose a smaller portrait photo.');
      return;
    }

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read selected file.'));
        reader.readAsDataURL(file);
      });

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Could not decode portrait image.'));
        image.src = dataUrl;
      });

      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const targetW = Math.max(120, Math.round((img.width || 640) * scale));
      const targetH = Math.max(120, Math.round((img.height || 480) * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Browser canvas rendering is unavailable.');
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);
      const normalizedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const baseMetrics = analyzeCanvasBiometrics(ctx, targetW, targetH);
      const nativeFace = await detectNativeFacePresence(canvas);

      setUploadedPreviewUrl(normalizedDataUrl);
      setUploadedMetrics({
        ...baseMetrics,
        faceDetectedNative: nativeFace,
      });
    } catch (err) {
      setUploadedPreviewUrl(null);
      setUploadedMetrics(null);
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to process the selected image.'
      );
    }
  };

  const submitFaceVerification = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanEmail = sanitizeEmailInput(visitorEmail, 128);
    if (cleanEmail && !isValidEmailAddress(cleanEmail)) {
      setErrorMsg('Please enter a valid contact email or leave the email field blank.');
      return;
    }

    const cleanName = sanitizeSingleLineText(visitorName, 80) || 'Face Verified Visitor';

    setIsVerifying(true);
    try {
      let faceCapture = '';
      let livenessCapture: string | undefined;
      let metrics: ClientBiometricMetrics;
      let verificationMethod = 'live_webcam_face_scan';

      if (activeTab === 'webcam') {
        const video = videoRef.current;
        if (!video || !cameraReady || video.videoWidth < 60 || video.videoHeight < 60) {
          throw new Error('Camera preview is not ready yet. Please wait a moment or upload a portrait photo.');
        }

        const scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
        const width = Math.max(160, Math.round(video.videoWidth * scale));
        const height = Math.max(160, Math.round(video.videoHeight * scale));

        const canvas1 = document.createElement('canvas');
        canvas1.width = width;
        canvas1.height = height;
        const ctx1 = canvas1.getContext('2d');
        if (!ctx1) throw new Error('Unable to capture frame from camera.');

        setScanStageText('Capturing primary facial frame...');
        ctx1.drawImage(video, 0, 0, width, height);
        faceCapture = canvas1.toDataURL('image/jpeg', 0.9);
        const frame1Pixels = ctx1.getImageData(0, 0, width, height).data;
        const baseMetrics = analyzeCanvasBiometrics(ctx1, width, height);
        const nativeFace = await detectNativeFacePresence(canvas1);

        setScanStageText('Capturing second liveness frame...');
        await new Promise((r) => setTimeout(r, 450));

        const canvas2 = document.createElement('canvas');
        canvas2.width = width;
        canvas2.height = height;
        const ctx2 = canvas2.getContext('2d');
        if (ctx2 && video.readyState >= 2) {
          ctx2.drawImage(video, 0, 0, width, height);
          livenessCapture = canvas2.toDataURL('image/jpeg', 0.88);
          const frame2Pixels = ctx2.getImageData(0, 0, width, height).data;
          metrics = {
            ...baseMetrics,
            faceDetectedNative: nativeFace,
            frameDelta: computeFrameLumaDelta(frame1Pixels, frame2Pixels),
          };
        } else {
          metrics = {
            ...baseMetrics,
            faceDetectedNative: nativeFace,
          };
        }
      } else {
        if (!uploadedPreviewUrl || !uploadedMetrics) {
          throw new Error('Please upload a clear JPEG, PNG, or WebP portrait photo first.');
        }
        faceCapture = uploadedPreviewUrl;
        metrics = uploadedMetrics;
        verificationMethod = 'uploaded_portrait_photo';
      }

      setScanStageText('Verifying human presence securely...');
      const telemetry = await collectComprehensiveClientTelemetry().catch(() => ({}));

      const res = await fetch('/api/verify-human-face', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          faceCapture,
          livenessCapture,
          livenessChallenge: activeTab === 'webcam' ? LIVENESS_CHALLENGE : undefined,
          verificationMethod,
          biometricMetrics: metrics,
          purpose: 'cv_download',
          isCvDownloadFlow: true,
          skipEmail: true,
          telemetry,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        throw new Error(
          data?.reason || data?.error || 'Face verification service returned an error. Please retry.'
        );
      }

      if (!data.verified || !data.verificationToken || !data.verificationId) {
        setErrorMsg(
          data.reason ||
            'Could not confirm a clear real human face. Center your uncovered face in soft lighting and retry.'
        );
        return;
      }

      const confidence = Math.round(Number(data.confidence ?? 90));
      setSuccessMsg(`Face verified (${confidence}% confidence). Unlocking CV download...`);
      stopCamera();

      onVerified({
        verificationId: String(data.verificationId),
        verificationToken: String(data.verificationToken),
        confidence,
        method: String(data.method || verificationMethod),
        verifiedAt: Number(data.verifiedAt || Date.now()),
        expiresAt: Number(data.expiresAt || Date.now() + 30 * 60 * 1000),
        displayName: cleanName,
        email: cleanEmail || null,
        previewDataUrl: faceCapture,
      });
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to complete face verification right now. Please try again.'
      );
    } finally {
      setIsVerifying(false);
      setScanStageText(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="face-verify-modal-title"
      className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-xl max-h-[92vh] flex flex-col rounded-2xl bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] shadow-[var(--shadow-panel)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-[var(--surface-2)] border-b border-[var(--line)]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[var(--gold-tint)] text-[var(--gold)] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3
                id="face-verify-modal-title"
                className="text-base sm:text-lg font-heading font-semibold text-[var(--ink)] truncate"
              >
                Face Verification for CV Download
              </h3>
              <p className="text-xs text-[var(--ink-2)] truncate">
                Quick anti-bot human presence check · No social login required
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isVerifying}
            onClick={onClose}
            aria-label="Close face verification"
            className="min-w-[44px] min-h-[44px] rounded-[12px] text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface)] inline-flex items-center justify-center cursor-pointer shrink-0 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Mode Switch */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-[12px] bg-[var(--bg)] border border-[var(--line)]">
            <button
              type="button"
              disabled={isVerifying}
              onClick={() => {
                setErrorMsg(null);
                setActiveTab('webcam');
              }}
              className={`min-h-[44px] px-3 rounded-[10px] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                activeTab === 'webcam'
                  ? 'bg-[var(--gold)] text-[var(--on-gold)]'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <Camera className="w-4 h-4 shrink-0" />
              <span>Live Camera</span>
            </button>
            <button
              type="button"
              disabled={isVerifying}
              onClick={() => {
                setErrorMsg(null);
                setActiveTab('upload');
              }}
              className={`min-h-[44px] px-3 rounded-[10px] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                activeTab === 'upload'
                  ? 'bg-[var(--gold)] text-[var(--on-gold)]'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span>Upload Photo</span>
            </button>
          </div>

          {/* Capture / Upload Viewport */}
          {activeTab === 'webcam' ? (
            <div className="space-y-3">
              <div className="relative w-full aspect-[4/3] rounded-2xl bg-[var(--bg)] border border-[var(--line)] overflow-hidden flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover scale-x-[-1] ${
                    cameraReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {/* Face Guide Ring */}
                {cameraReady && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <div className="w-44 h-56 sm:w-52 sm:h-64 rounded-[999px] border-2 border-dashed border-[var(--gold)] shadow-[0_0_0_9999px_rgba(7,13,31,0.35)]" />
                  </div>
                )}

                {cameraStarting && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-[var(--ink-2)] bg-[var(--bg)]/85">
                    <RefreshCw className="w-5 h-5 animate-spin text-[var(--gold)]" />
                    <span>Starting camera preview...</span>
                  </div>
                )}

                {!cameraStarting && cameraError && (
                  <div className="absolute inset-0 p-5 flex flex-col items-center justify-center text-center gap-3 bg-[var(--surface-2)]">
                    <AlertCircle className="w-6 h-6 text-[var(--danger)] shrink-0" />
                    <p className="text-xs sm:text-sm text-[var(--ink)] max-w-sm leading-relaxed">
                      {cameraError}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={startCamera}
                        className="min-h-[44px] px-4 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--gold)] cursor-pointer"
                      >
                        Retry Camera
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('upload')}
                        className="min-h-[44px] px-4 rounded-[12px] bg-[var(--gold)] text-[var(--on-gold)] text-xs font-semibold cursor-pointer"
                      >
                        Switch to Upload Photo
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <p className="text-xs text-[var(--ink-2)] text-center">
                Center your uncovered face inside the oval in balanced lighting and look straight ahead.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-5 rounded-2xl bg-[var(--bg)] border border-dashed border-[var(--line)] flex flex-col items-center justify-center text-center gap-3">
                {uploadedPreviewUrl ? (
                  <div className="space-y-3 flex flex-col items-center">
                    <img
                      src={uploadedPreviewUrl}
                      alt="Selected portrait preview"
                      className="w-40 h-40 rounded-2xl object-cover border border-[var(--gold)]"
                    />
                    <button
                      type="button"
                      disabled={isVerifying}
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[44px] px-4 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--gold)] cursor-pointer"
                    >
                      Choose a Different Photo
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-xl bg-[var(--gold-tint)] text-[var(--gold)] flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[var(--ink)]">
                        Upload a clear portrait photo
                      </p>
                      <p className="text-xs text-[var(--ink-2)]">
                        JPEG, PNG, or WebP up to 8 MB · One clear human face visible
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isVerifying}
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[44px] px-5 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--gold)] cursor-pointer"
                    >
                      Select Portrait Image
                    </button>
                  </>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            </div>
          )}

          {/* Optional Visitor Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="face-verify-name"
                className="block text-xs font-semibold text-[var(--ink-2)]"
              >
                Your Name (Optional)
              </label>
              <input
                id="face-verify-name"
                type="text"
                maxLength={80}
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="Recruiter or visitor name"
                className="w-full h-11 px-3 rounded-[12px] bg-[var(--bg)] border border-[var(--line)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--gold)]"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="face-verify-email"
                className="block text-xs font-semibold text-[var(--ink-2)]"
              >
                Contact Email (Optional)
              </label>
              <input
                id="face-verify-email"
                type="email"
                maxLength={128}
                value={visitorEmail}
                onChange={(e) => setVisitorEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full h-11 px-3 rounded-[12px] bg-[var(--bg)] border border-[var(--line)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--gold)]"
              />
            </div>
          </div>

          {/* Feedback banners */}
          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--danger)] text-[var(--danger)] text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="p-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--success)] text-[var(--success)] text-xs flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <p className="text-xs text-[var(--ink-2)] leading-relaxed">
            Your photo is used solely to confirm a real human visitor and issue a temporary download pass. You can erase your stored verification capture anytime from the CV bar or{' '}
            <a href="/data-deletion" className="text-[var(--gold-text)] hover:underline font-semibold">
              Data Deletion
            </a>
            .
          </p>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 bg-[var(--surface-2)] border-t border-[var(--line)] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
          <button
            type="button"
            disabled={isVerifying}
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] text-sm font-medium text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={
              isVerifying ||
              (activeTab === 'webcam' && !cameraReady) ||
              (activeTab === 'upload' && !uploadedPreviewUrl)
            }
            onClick={submitFaceVerification}
            className="min-h-[48px] px-6 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--on-gold)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isVerifying ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                <span>{scanStageText || 'Verifying face...'}</span>
              </>
            ) : (
              <>
                <UserCheck className="w-4 h-4 shrink-0" />
                <span>
                  {activeTab === 'webcam' ? 'Verify Face & Unlock CV' : 'Verify Photo & Unlock CV'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
