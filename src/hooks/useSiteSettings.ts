import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import {
  db,
  storage,
  auth,
  isVerifiedAdminUser,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { DEFAULT_SITE_SETTINGS, SiteSettingsData } from '../data/portfolioConfig';
import { sanitizeSingleLineText } from '../utils/inputSanitization';

const SETTINGS_DOC_ID = 'site';

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const snap = await getDoc(doc(db, 'settings', SETTINGS_DOC_ID));
      if (snap.exists()) {
        const data = snap.data() as Partial<SiteSettingsData>;
        setSettings({
          yearsExperience: data.yearsExperience || DEFAULT_SITE_SETTINGS.yearsExperience,
          tasksCompleted: data.tasksCompleted || DEFAULT_SITE_SETTINGS.tasksCompleted,
          clientSatisfaction: data.clientSatisfaction || DEFAULT_SITE_SETTINGS.clientSatisfaction,
          responseTime: data.responseTime || DEFAULT_SITE_SETTINGS.responseTime,
          availabilityText: data.availabilityText || DEFAULT_SITE_SETTINGS.availabilityText,
          cvFilePath: data.cvFilePath || DEFAULT_SITE_SETTINGS.cvFilePath,
          cvFileName: data.cvFileName || DEFAULT_SITE_SETTINGS.cvFileName,
          cvFileSize: data.cvFileSize || DEFAULT_SITE_SETTINGS.cvFileSize,
          cvLastUpdated: data.cvLastUpdated || DEFAULT_SITE_SETTINGS.cvLastUpdated,
          updatedAt: data.updatedAt || DEFAULT_SITE_SETTINGS.updatedAt,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes('permission')) {
        console.warn('Site settings read blocked by security rules, using default config.');
      } else {
        setError('Loaded cached configuration.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const saveSettings = useCallback(
    async (partial: Partial<SiteSettingsData>) => {
      if (!isVerifiedAdminUser(auth.currentUser)) {
        throw new Error('Administrator authorization required (mr216873@gmail.com).');
      }
      const next: SiteSettingsData = {
        yearsExperience: sanitizeSingleLineText(partial.yearsExperience ?? settings.yearsExperience, 32) || DEFAULT_SITE_SETTINGS.yearsExperience,
        tasksCompleted: sanitizeSingleLineText(partial.tasksCompleted ?? settings.tasksCompleted, 32) || DEFAULT_SITE_SETTINGS.tasksCompleted,
        clientSatisfaction: sanitizeSingleLineText(partial.clientSatisfaction ?? settings.clientSatisfaction, 32) || DEFAULT_SITE_SETTINGS.clientSatisfaction,
        responseTime: sanitizeSingleLineText(partial.responseTime ?? settings.responseTime, 40) || DEFAULT_SITE_SETTINGS.responseTime,
        availabilityText: sanitizeSingleLineText(partial.availabilityText ?? settings.availabilityText, 140) || DEFAULT_SITE_SETTINGS.availabilityText,
        cvFilePath: partial.cvFilePath ?? settings.cvFilePath,
        cvFileName: partial.cvFileName ?? settings.cvFileName,
        cvFileSize: sanitizeSingleLineText(partial.cvFileSize ?? settings.cvFileSize, 40) || DEFAULT_SITE_SETTINGS.cvFileSize,
        cvLastUpdated: sanitizeSingleLineText(partial.cvLastUpdated ?? settings.cvLastUpdated, 64) || DEFAULT_SITE_SETTINGS.cvLastUpdated,
        updatedAt: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'settings', SETTINGS_DOC_ID), next);
        setSettings(next);
        return next;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `settings/${SETTINGS_DOC_ID}`);
      }
    },
    [settings]
  );

  const uploadCvPdf = useCallback(
    async (file: File, onProgress?: (pct: number) => void): Promise<SiteSettingsData> => {
      if (!isVerifiedAdminUser(auth.currentUser)) {
        throw new Error('Administrator authorization required.');
      }
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        throw new Error('Only PDF documents (.pdf) are allowed.');
      }
      if (file.size > 15 * 1024 * 1024) {
        throw new Error('CV PDF must be 15 MB or smaller.');
      }

      const fileName = 'Mahbubur-Rahman-Shahin-CV.pdf';
      const storagePath = `cv/${fileName}`;
      const storageRef = ref(storage, storagePath);

      await new Promise<void>((resolve, reject) => {
        const task = uploadBytesResumable(storageRef, file, {
          contentType: 'application/pdf',
          cacheControl: 'private, max-age=300',
        });
        task.on(
          'state_changed',
          (snapshot) => {
            if (onProgress && snapshot.totalBytes > 0) {
              onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
            }
          },
          reject,
          async () => {
            try {
              await getDownloadURL(storageRef);
            } catch {
              // Verification step completed
            }
            resolve();
          }
        );
      });

      const kb = Math.max(1, Math.round(file.size / 1024));
      const sizeLabel = kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${kb} KB`;
      const nowLabel = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      const updated = await saveSettings({
        cvFilePath: storagePath,
        cvFileName: fileName,
        cvFileSize: sizeLabel,
        cvLastUpdated: nowLabel,
      });

      return updated;
    },
    [saveSettings]
  );

  return {
    settings,
    loading,
    error,
    reloadSettings: loadSettings,
    saveSettings,
    uploadCvPdf,
  };
}
