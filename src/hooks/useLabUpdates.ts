import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  limit,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  db,
  storage,
  auth,
  isVerifiedAdminUser,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  LabUpdateCategory,
  LabUpdateEntry,
  LabUpdateStatus,
  STARTER_LAB_UPDATES,
} from '../data/portfolioConfig';
import {
  sanitizeMultilineText,
  sanitizeSafeHref,
  sanitizeSingleLineText,
} from '../utils/inputSanitization';

export interface LabUpdateInput {
  title: string;
  date: string;
  category: LabUpdateCategory;
  status: LabUpdateStatus;
  description: string;
  imageUrl?: string;
  link?: string;
  featured?: boolean;
}

export function isWithinLastDays(dateStr: string, days = 30): boolean {
  const parsed = Date.parse(dateStr);
  if (Number.isNaN(parsed)) return false;
  const diff = Date.now() - parsed;
  return diff >= -86_400_000 && diff <= days * 86_400_000;
}

function sortUpdatesDescending(items: LabUpdateEntry[]): LabUpdateEntry[] {
  return [...items].sort((a, b) => {
    const timeB = Date.parse(b.date || b.createdAt || '') || 0;
    const timeA = Date.parse(a.date || a.createdAt || '') || 0;
    if (timeB !== timeA) return timeB - timeA;
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  });
}

export function useLabUpdates() {
  const [updates, setUpdates] = useState<LabUpdateEntry[]>(() =>
    sortUpdatesDescending(STARTER_LAB_UPDATES)
  );
  const [hasFirestoreDocs, setHasFirestoreDocs] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUpdates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const q = query(collection(db, 'updates'), limit(50));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const list: LabUpdateEntry[] = snap.docs.map((d) => {
          const data = d.data() as Omit<LabUpdateEntry, 'id'>;
          return {
            id: d.id,
            title: data.title,
            date: data.date,
            category: data.category,
            status: data.status,
            description: data.description,
            imageUrl: data.imageUrl,
            link: data.link,
            featured: Boolean(data.featured),
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
            isStarterFallback: false,
          };
        });
        setUpdates(sortUpdatesDescending(list));
        setHasFirestoreDocs(true);
      } else {
        setUpdates(sortUpdatesDescending(STARTER_LAB_UPDATES));
        setHasFirestoreDocs(false);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('Lab updates fallback activated:', msg);
      setUpdates(sortUpdatesDescending(STARTER_LAB_UPDATES));
      setHasFirestoreDocs(false);
      setError('Showing curated portfolio entries while live feed reconnects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUpdates();
  }, [fetchUpdates]);

  const buildSanitizedPayload = (input: LabUpdateInput, createdAt: string, updatedAt?: string) => {
    const title = sanitizeSingleLineText(input.title, 140);
    if (!title || title.length < 2) {
      throw new Error('Title must be between 2 and 140 characters.');
    }
    const description = sanitizeMultilineText(input.description, 1200);
    if (!description || description.length < 5) {
      throw new Error('Description must be between 5 and 1200 characters.');
    }
    const cleanDate = /^\d{4}-\d{2}-\d{2}/.test(input.date.trim())
      ? input.date.trim().slice(0, 64)
      : new Date().toISOString().slice(0, 10);

    const payload: Record<string, unknown> = {
      title,
      date: cleanDate,
      category: input.category,
      status: input.status,
      description,
      featured: Boolean(input.featured),
      createdAt,
    };

    if (updatedAt) {
      payload.updatedAt = updatedAt;
    }

    const cleanImg = input.imageUrl ? sanitizeSafeHref(input.imageUrl) : '';
    if (cleanImg && cleanImg.startsWith('https://')) {
      payload.imageUrl = cleanImg.slice(0, 512);
    }

    const cleanLink = input.link ? sanitizeSafeHref(input.link) : '';
    if (cleanLink && cleanLink.startsWith('https://')) {
      payload.link = cleanLink.slice(0, 512);
    }

    return payload;
  };

  const createUpdate = useCallback(
    async (input: LabUpdateInput) => {
      if (!isVerifiedAdminUser(auth.currentUser)) {
        throw new Error('Verified owner Google sign-in required.');
      }
      const slugBase = input.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48);
      const docId = `upd_${slugBase || 'entry'}_${Date.now().toString(36)}`;
      const nowIso = new Date().toISOString();
      const payload = buildSanitizedPayload(input, nowIso, nowIso);
      try {
        await setDoc(doc(db, 'updates', docId), payload);
        await fetchUpdates();
        return docId;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `updates/${docId}`);
      }
    },
    [fetchUpdates]
  );

  const editUpdate = useCallback(
    async (id: string, input: LabUpdateInput, existingCreatedAt?: string) => {
      if (!isVerifiedAdminUser(auth.currentUser)) {
        throw new Error('Verified owner Google sign-in required.');
      }
      const nowIso = new Date().toISOString();
      const payload = buildSanitizedPayload(
        input,
        existingCreatedAt || nowIso,
        nowIso
      );
      delete payload.createdAt;
      try {
        await updateDoc(doc(db, 'updates', id), payload);
        await fetchUpdates();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `updates/${id}`);
      }
    },
    [fetchUpdates]
  );

  const removeUpdate = useCallback(
    async (id: string) => {
      if (!isVerifiedAdminUser(auth.currentUser)) {
        throw new Error('Verified owner Google sign-in required.');
      }
      try {
        await deleteDoc(doc(db, 'updates', id));
        await fetchUpdates();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `updates/${id}`);
      }
    },
    [fetchUpdates]
  );

  const uploadUpdateImage = useCallback(async (file: File): Promise<string> => {
    if (!isVerifiedAdminUser(auth.currentUser)) {
      throw new Error('Verified owner Google sign-in required.');
    }
    if (!file.type.startsWith('image/')) {
      throw new Error('Only image files are supported.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image size must be 5 MB or less.');
    }
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64);
    const storageRef = ref(storage, `public/lab_${Date.now()}_${cleanName}`);
    await uploadBytes(storageRef, file, { contentType: file.type });
    return await getDownloadURL(storageRef);
  }, []);

  // Controlled explicit admin-only seeding (never fires automatically on mount)
  const seedStarterUpdates = useCallback(async () => {
    if (!isVerifiedAdminUser(auth.currentUser)) {
      throw new Error('Verified owner Google sign-in required.');
    }
    try {
      for (const item of STARTER_LAB_UPDATES) {
        const nowIso = new Date().toISOString();
        const payload = buildSanitizedPayload(
          {
            title: item.title,
            date: item.date,
            category: item.category,
            status: item.status,
            description: item.description,
            imageUrl: item.imageUrl,
            link: item.link,
            featured: item.featured,
          },
          item.createdAt || nowIso,
          nowIso
        );
        await setDoc(doc(db, 'updates', item.id), payload);
      }
      await fetchUpdates();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'updates');
    }
  }, [fetchUpdates]);

  return {
    updates,
    hasFirestoreDocs,
    loading,
    error,
    reloadUpdates: fetchUpdates,
    createUpdate,
    editUpdate,
    removeUpdate,
    uploadUpdateImage,
    seedStarterUpdates,
  };
}
