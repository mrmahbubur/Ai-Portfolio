import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  getDocs,
  query,
  limit,
  deleteDoc,
  doc,
} from 'firebase/firestore';
import {
  FlaskConical,
  FileText,
  Download,
  Users,
  Plus,
  Edit3,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  LogOut,
  RefreshCw,
  Search,
  Database,
  Save,
  Server,
} from 'lucide-react';
import { SystemsEmailPanel } from './SystemsEmailPanel';
import {
  auth,
  db,
  googleAuthProvider,
  isVerifiedAdminUser,
  ADMIN_EMAIL,
} from '../lib/firebase';
import {
  LabUpdateCategory,
  LabUpdateEntry,
  LabUpdateStatus,
  SiteSettingsData,
} from '../data/portfolioConfig';
import { LabUpdateInput } from '../hooks/useLabUpdates';
import { NotFoundPage } from '../pages/NotFoundPage';

interface AdminDashboardProps {
  updates: LabUpdateEntry[];
  settings: SiteSettingsData;
  onCreateUpdate: (input: LabUpdateInput) => Promise<string | undefined>;
  onEditUpdate: (id: string, input: LabUpdateInput, existingCreatedAt?: string) => Promise<void>;
  onRemoveUpdate: (id: string) => Promise<void>;
  onUploadUpdateImage: (file: File) => Promise<string>;
  onSeedStarterUpdates: () => Promise<void>;
  onSaveSettings: (partial: Partial<SiteSettingsData>) => Promise<SiteSettingsData | undefined>;
  onUploadCvPdf: (file: File, onProgress?: (pct: number) => void) => Promise<SiteSettingsData>;
}

interface DownloadLogRecord {
  id: string;
  uid: string;
  name: string;
  email: string;
  verificationId?: string;
  confidence?: number;
  provider: string;
  fileName: string;
  referrer?: string;
  timestamp: string;
  timestampMs: number;
}

interface SubscriberRecord {
  id: string;
  email: string;
  name?: string;
  source?: string;
  subscribedAt: string;
  receivePlatformUpdates: boolean;
}

type AdminTab = 'updates' | 'cv' | 'downloads' | 'subscribers' | 'systems';

function csvEscape(val: unknown): string {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  updates,
  settings,
  onCreateUpdate,
  onEditUpdate,
  onRemoveUpdate,
  onUploadUpdateImage,
  onSeedStarterUpdates,
  onSaveSettings,
  onUploadCvPdf,
}) => {
  const [fbUser, setFbUser] = useState<User | null>(() => auth.currentUser);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('updates');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Lab Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCreatedAt, setEditingCreatedAt] = useState<string | undefined>(undefined);
  const [formTitle, setFormTitle] = useState('');
  const [formDate, setFormDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [formCategory, setFormCategory] = useState<LabUpdateCategory>('Invention');
  const [formStatus, setFormStatus] = useState<LabUpdateStatus>('Live');
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formLink, setFormLink] = useState('');
  const [formFeatured, setFormFeatured] = useState(false);
  const [isSavingUpdate, setIsSavingUpdate] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  // CV & Settings form state
  const [yearsExperience, setYearsExperience] = useState(settings.yearsExperience);
  const [tasksCompleted, setTasksCompleted] = useState(settings.tasksCompleted);
  const [clientSatisfaction, setClientSatisfaction] = useState(settings.clientSatisfaction);
  const [responseTime, setResponseTime] = useState(settings.responseTime);
  const [availabilityText, setAvailabilityText] = useState(settings.availabilityText);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [cvUploadPct, setCvUploadPct] = useState<number | null>(null);

  // Downloads & Subscribers lists
  const [downloads, setDownloads] = useState<DownloadLogRecord[]>([]);
  const [downloadsLoading, setDownloadsLoading] = useState(false);
  const [downloadSearch, setDownloadSearch] = useState('');
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [subscribersLoading, setSubscribersLoading] = useState(false);

  useEffect(() => {
    setYearsExperience(settings.yearsExperience);
    setTasksCompleted(settings.tasksCompleted);
    setClientSatisfaction(settings.clientSatisfaction);
    setResponseTime(settings.responseTime);
    setAvailabilityText(settings.availabilityText);
  }, [settings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setFbUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const authorizedAdmin = isVerifiedAdminUser(fbUser);

  const notify = useCallback((type: 'success' | 'error', text: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ type, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5000);
  }, []);

  const loadDownloads = useCallback(async () => {
    if (!authorizedAdmin) return;
    setDownloadsLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'downloads'), limit(100)));
      const rows = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DownloadLogRecord, 'id'>),
      }));
      rows.sort((a, b) => (b.timestampMs || 0) - (a.timestampMs || 0));
      setDownloads(rows);
    } catch (err) {
      console.error('[AdminDashboard] Failed to load download logs:', err);
      notify('error', err instanceof Error ? err.message : 'Unable to load CV download logs.');
    } finally {
      setDownloadsLoading(false);
    }
  }, [authorizedAdmin, notify]);

  const loadSubscribers = useCallback(async () => {
    if (!authorizedAdmin) return;
    setSubscribersLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'subscribers'), limit(100)));
      const rows = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SubscriberRecord, 'id'>),
      }));
      rows.sort((a, b) => (b.subscribedAt || '').localeCompare(a.subscribedAt || ''));
      setSubscribers(rows);
    } catch (err) {
      console.error('[AdminDashboard] Failed to load subscribers:', err);
      notify('error', err instanceof Error ? err.message : 'Unable to load subscribers.');
    } finally {
      setSubscribersLoading(false);
    }
  }, [authorizedAdmin, notify]);

  useEffect(() => {
    if (!authorizedAdmin) return;
    if (activeTab === 'downloads') loadDownloads();
    if (activeTab === 'subscribers') loadSubscribers();
  }, [authorizedAdmin, activeTab, loadDownloads, loadSubscribers]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      const res = await signInWithPopup(auth, googleAuthProvider);
      if (!isVerifiedAdminUser(res.user)) {
        setAuthError(
          `Signed in as ${res.user.email || 'unknown'}. Administrative access is restricted strictly to verified ${ADMIN_EMAIL}.`
        );
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in cancelled or failed.');
    }
  };

  const resetUpdateForm = () => {
    setEditingId(null);
    setEditingCreatedAt(undefined);
    setFormTitle('');
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormCategory('Invention');
    setFormStatus('Live');
    setFormDescription('');
    setFormImageUrl('');
    setFormLink('');
    setFormFeatured(false);
  };

  const handleSubmitUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingUpdate(true);
    try {
      const payload: LabUpdateInput = {
        title: formTitle,
        date: formDate,
        category: formCategory,
        status: formStatus,
        description: formDescription,
        imageUrl: formImageUrl.trim() || undefined,
        link: formLink.trim() || undefined,
        featured: formFeatured,
      };
      if (editingId) {
        await onEditUpdate(editingId, payload, editingCreatedAt);
        notify('success', 'Lab entry updated.');
      } else {
        await onCreateUpdate(payload);
        notify('success', 'New Lab entry published.');
      }
      resetUpdateForm();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save entry.');
    } finally {
      setIsSavingUpdate(false);
    }
  };

  const handleEditSelect = (entry: LabUpdateEntry) => {
    setEditingId(entry.id);
    setEditingCreatedAt(entry.createdAt);
    setFormTitle(entry.title);
    setFormDate(entry.date.slice(0, 10));
    setFormCategory(entry.category);
    setFormStatus(entry.status);
    setFormDescription(entry.description);
    setFormImageUrl(entry.imageUrl || '');
    setFormLink(entry.link || '');
    setFormFeatured(Boolean(entry.featured));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportDownloadsCsv = () => {
    const header = ['Timestamp', 'Name', 'Email', 'Method', 'Pass ID', 'Confidence', 'File', 'Referrer'];
    const lines = filteredDownloads.map((r) =>
      [
        csvEscape(r.timestamp),
        csvEscape(r.name),
        csvEscape(r.email),
        csvEscape(r.provider),
        csvEscape(r.verificationId || ''),
        csvEscape(r.confidence !== undefined ? `${r.confidence}%` : ''),
        csvEscape(r.fileName),
        csvEscape(r.referrer || ''),
      ].join(',')
    );
    const csv = [header.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mrs-cv-downloads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const filteredDownloads = useMemo(() => {
    const q = downloadSearch.trim().toLowerCase();
    if (!q) return downloads;
    return downloads.filter(
      (d) =>
        d.name?.toLowerCase().includes(q) ||
        d.email?.toLowerCase().includes(q) ||
        d.provider?.toLowerCase().includes(q)
    );
  }, [downloads, downloadSearch]);

  if (!authReady) {
    return (
      <div className="p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] text-xs font-mono text-[var(--text-muted)]">
        Checking credentials...
      </div>
    );
  }

  // Strict security gate: everyone except verified mr216873@gmail.com sees the 404 page
  if (!authorizedAdmin) {
    return (
      <NotFoundPage
        requestedPath="/admin"
        showOwnerSignInTrigger={!fbUser}
        onOwnerGoogleSignIn={handleGoogleSignIn}
        authError={authError}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Admin Header */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono text-[var(--gold)] uppercase font-semibold tracking-wider block">
            Verified Administrator Workspace
          </span>
          <h2 className="text-xl font-heading font-bold text-[var(--text)]">
            Owner Console · {fbUser?.email}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => signOut(auth)}
          className="px-4 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)] inline-flex items-center gap-1.5 cursor-pointer self-start"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] pb-3">
        {(
          [
            { id: 'updates', label: 'Lab Updates', icon: FlaskConical },
            { id: 'cv', label: 'CV & Site Metrics', icon: FileText },
            { id: 'downloads', label: 'CV Downloads Log', icon: Download },
            { id: 'subscribers', label: 'Subscribers', icon: Users },
            { id: 'systems', label: 'Systems & Email', icon: Server },
          ] as Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }>
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--gold)] text-[var(--gold-ink)]'
                  : 'bg-[var(--panel)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {toast && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-mono flex items-center gap-2 ${
            toast.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-[var(--success-text)]'
              : 'bg-rose-500/10 border-rose-500/30 text-[var(--danger-text)]'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* TAB 1: LAB UPDATES CRUD */}
      {activeTab === 'updates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSubmitUpdate}
            className="lg:col-span-5 p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-heading font-bold text-[var(--text)]">
                {editingId ? 'Edit Lab Entry' : 'Publish Lab Entry'}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={resetUpdateForm}
                  className="text-xs font-mono text-[var(--gold)] hover:underline cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-[var(--text-secondary)] block">Title</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={140}
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="Release headline..."
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-[var(--text-secondary)] block">Date</label>
                <input
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-[var(--text-secondary)] block">Category</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as LabUpdateCategory)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
                >
                  <option value="Invention">Invention</option>
                  <option value="Release">Release</option>
                  <option value="Update">Update</option>
                  <option value="Experiment">Experiment</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-[var(--text-secondary)] block">Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as LabUpdateStatus)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
                >
                  <option value="Live">Live</option>
                  <option value="In progress">In progress</option>
                  <option value="Coming soon">Coming soon</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                    className="accent-[var(--gold)]"
                  />
                  <span>Pin as Featured</span>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-[var(--text-secondary)] block">
                Description
              </label>
              <textarea
                rows={4}
                required
                minLength={5}
                maxLength={1200}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Describe what was built or updated..."
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-[var(--text-secondary)] block">
                Destination HTTPS Link (optional)
              </label>
              <input
                type="url"
                value={formLink}
                onChange={(e) => setFormLink(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-[var(--text-secondary)] block">
                Cover Image URL or Upload to Storage public/
              </label>
              <input
                type="url"
                value={formImageUrl}
                onChange={(e) => setFormImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
              />
              <label className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--gold)] hover:underline cursor-pointer pt-1">
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingImage ? 'Uploading image...' : 'Upload image file'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setIsUploadingImage(true);
                    try {
                      const url = await onUploadUpdateImage(file);
                      setFormImageUrl(url);
                      notify('success', 'Image uploaded to public Storage.');
                    } catch (err) {
                      notify('error', err instanceof Error ? err.message : 'Image upload failed.');
                    } finally {
                      setIsUploadingImage(false);
                    }
                  }}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={isSavingUpdate}
              className="w-full py-2.5 px-4 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSavingUpdate ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>{editingId ? 'Save Changes' : 'Create Lab Update'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-heading font-bold text-[var(--text)]">
                Published &amp; Queued Entries ({updates.length})
              </h3>
              <button
                type="button"
                disabled={isSeeding}
                onClick={async () => {
                  setIsSeeding(true);
                  try {
                    await onSeedStarterUpdates();
                    notify('success', 'Curated starter Lab items synced to Firestore.');
                  } catch (err) {
                    notify('error', err instanceof Error ? err.message : 'Seeding failed.');
                  } finally {
                    setIsSeeding(false);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-[var(--panel)] border border-[var(--border)] text-xs font-mono text-[var(--gold)] hover:border-[var(--border-strong)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{isSeeding ? 'Syncing...' : 'Seed Starter Lab Items'}</span>
              </button>
            </div>

            <div className="space-y-3">
              {updates.map((u) => (
                <div
                  key={u.id}
                  className="p-4 rounded-xl bg-[var(--panel)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                      <span className="text-[var(--gold)] font-semibold">{u.category}</span>
                      <span>·</span>
                      <span>{u.status}</span>
                      <span>·</span>
                      <span>{u.date}</span>
                      {u.isStarterFallback && (
                        <>
                          <span>·</span>
                          <span className="text-amber-400">Preview Seed</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[var(--text)] truncate">{u.title}</p>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                      {u.description}
                    </p>
                  </div>

                  {!u.isStarterFallback && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditSelect(u)}
                        className="p-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--gold)] cursor-pointer"
                        title="Edit entry"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await onRemoveUpdate(u.id);
                            notify('success', 'Entry deleted.');
                          } catch (err) {
                            notify('error', err instanceof Error ? err.message : 'Delete failed.');
                          }
                        }}
                        className="p-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[var(--danger-text)] hover:bg-rose-500/10 cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CV UPLOAD & SITE SETTINGS */}
      {activeTab === 'cv' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
            <h3 className="text-base font-heading font-bold text-[var(--text)]">
              Upload / Replace Executive CV (PDF)
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Uploads to protected Firebase Storage path <code>{settings.cvFilePath}</code> and updates the live Last Updated &amp; Size metadata on the homepage.
            </p>
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs font-mono space-y-1">
              <p className="text-[var(--text)] font-semibold">{settings.cvFileName}</p>
              <p className="text-[var(--text-muted)]">
                Size: {settings.cvFileSize} · Updated: {settings.cvLastUpdated}
              </p>
            </div>

            <label className="w-full py-3 px-4 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>
                {cvUploadPct !== null ? `Uploading ${cvUploadPct}%...` : 'Select New CV PDF'}
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setCvUploadPct(0);
                  try {
                    await onUploadCvPdf(file, (pct) => setCvUploadPct(pct));
                    notify('success', 'New CV PDF uploaded and settings/site metadata updated.');
                  } catch (err) {
                    notify('error', err instanceof Error ? err.message : 'CV upload failed.');
                  } finally {
                    setCvUploadPct(null);
                  }
                }}
              />
            </label>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setIsSavingSettings(true);
              try {
                await onSaveSettings({
                  yearsExperience,
                  tasksCompleted,
                  clientSatisfaction,
                  responseTime,
                  availabilityText,
                });
                notify('success', 'Portfolio hero metrics and availability updated.');
              } catch (err) {
                notify('error', err instanceof Error ? err.message : 'Could not save settings.');
              } finally {
                setIsSavingSettings(false);
              }
            }}
            className="lg:col-span-7 p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4"
          >
            <h3 className="text-base font-heading font-bold text-[var(--text)]">
              Hero Key Metrics &amp; Availability
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-mono text-[var(--text-secondary)]">
                  Years Experience
                </label>
                <input
                  type="text"
                  required
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-mono text-[var(--text-secondary)]">
                  Tasks Completed
                </label>
                <input
                  type="text"
                  required
                  value={tasksCompleted}
                  onChange={(e) => setTasksCompleted(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-mono text-[var(--text-secondary)]">
                  Client Satisfaction
                </label>
                <input
                  type="text"
                  required
                  value={clientSatisfaction}
                  onChange={(e) => setClientSatisfaction(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-mono text-[var(--text-secondary)]">
                  Response SLA
                </label>
                <input
                  type="text"
                  required
                  value={responseTime}
                  onChange={(e) => setResponseTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono text-[var(--text-secondary)]">
                Availability Line
              </label>
              <input
                type="text"
                required
                value={availabilityText}
                onChange={(e) => setAvailabilityText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingSettings}
              className="px-5 py-2.5 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {isSavingSettings ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Save Settings</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: CV DOWNLOAD LOGS */}
      {activeTab === 'downloads' && (
        <div className="p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
              <input
                type="text"
                value={downloadSearch}
                onChange={(e) => setDownloadSearch(e.target.value)}
                placeholder="Filter by visitor name, email, or provider..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--text)]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadDownloads}
                className="px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono text-[var(--text-secondary)] cursor-pointer inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${downloadsLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleExportDownloadsCsv}
                disabled={filteredDownloads.length === 0}
                className="px-4 py-2 rounded-lg bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV ({filteredDownloads.length})</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--gold)] font-mono">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Provider</th>
                  <th className="py-2.5 pr-4">Referrer</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60 text-[var(--text-secondary)]">
                {filteredDownloads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-[var(--text-muted)] font-mono">
                      {downloadsLoading ? 'Loading records...' : 'No CV download logs yet.'}
                    </td>
                  </tr>
                ) : (
                  filteredDownloads.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2.5 pr-4 font-mono whitespace-nowrap">
                        {new Date(row.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2.5 pr-4 font-semibold text-[var(--text)]">{row.name}</td>
                      <td className="py-2.5 pr-4 font-mono">{row.email || '—'}</td>
                      <td className="py-2.5 pr-4 font-mono text-[var(--gold)]">{row.provider}</td>
                      <td className="py-2.5 pr-4 truncate max-w-[160px]">{row.referrer || 'direct'}</td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteDoc(doc(db, 'downloads', row.id));
                              await loadDownloads();
                              notify('success', 'Download record removed.');
                            } catch (err) {
                              notify('error', err instanceof Error ? err.message : 'Unable to remove download record.');
                            }
                          }}
                          className="text-[var(--danger-text)] hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SUBSCRIBERS */}
      {activeTab === 'subscribers' && (
        <div className="p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-heading font-bold text-[var(--text)]">
              Lab &amp; Update Subscribers ({subscribers.length})
            </h3>
            <button
              type="button"
              onClick={loadSubscribers}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono text-[var(--text-secondary)] cursor-pointer inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${subscribersLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--gold)] font-mono">
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Source</th>
                  <th className="py-2.5 pr-4">Subscribed At</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60 text-[var(--text-secondary)]">
                {subscribers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[var(--text-muted)] font-mono">
                      {subscribersLoading ? 'Loading subscribers...' : 'No subscribers logged yet.'}
                    </td>
                  </tr>
                ) : (
                  subscribers.map((sub) => (
                    <tr key={sub.id}>
                      <td className="py-2.5 pr-4 font-mono text-[var(--text)]">{sub.email}</td>
                      <td className="py-2.5 pr-4 font-mono">{sub.source || 'modal'}</td>
                      <td className="py-2.5 pr-4 font-mono">
                        {new Date(sub.subscribedAt).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteDoc(doc(db, 'subscribers', sub.id));
                              await loadSubscribers();
                              notify('success', 'Subscriber deleted.');
                            } catch (err) {
                              notify('error', err instanceof Error ? err.message : 'Unable to delete subscriber.');
                            }
                          }}
                          className="text-[var(--danger-text)] hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: SYSTEMS & EMAIL */}
      {activeTab === 'systems' && fbUser && (
        <SystemsEmailPanel user={fbUser} onNotify={notify} />
      )}
    </div>
  );
};
