import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Scale, FileText, Lock, Eye, AlertCircle, RefreshCw } from 'lucide-react';

interface SitePolicyItem {
  id: string;
  title: string;
  shortDescription: string;
  lastUpdated: string;
  effectiveYear: number;
  version: string;
  content: string[];
}

interface SitePoliciesManifest {
  effectiveYear: number;
  lastRunTimestamp: string;
  lastMaintenanceRunAt?: string;
  lastMaintenanceStatus?: 'applied' | 'already_up_to_date';
  lastUpdatedIso?: string;
  copyrightText: string;
  ownerEmail: string;
  policies: Record<string, SitePolicyItem>;
  legalComplianceStandards: string[];
}

interface MaintenanceHistoryItem {
  updateId: string;
  year: number;
  timestamp: string;
  maintenanceExecutedAt?: string;
  status: 'applied' | 'already_up_to_date';
  summary: string;
}

interface SitePoliciesModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: string;
}

export const SitePoliciesModal: React.FC<SitePoliciesModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'terms-of-service',
}) => {
  const [manifest, setManifest] = useState<SitePoliciesManifest | null>(null);
  const [maintenanceHistory, setMaintenanceHistory] = useState<MaintenanceHistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<string>(defaultTab);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    if (!isOpen) return;

    let mounted = true;
    setLoading(true);

    Promise.all([
      fetch('/api/policies/current').then((res) => res.json()),
      fetch('/api/policies/history?limit=10')
        .then((res) => res.json())
        .catch(() => ({ history: [] })),
    ])
      .then(([data, historyData]) => {
        if (mounted && data?.policies) {
          setManifest(data);
          if (!data.policies[defaultTab] && defaultTab !== 'maintenance-history') {
            const firstKey = Object.keys(data.policies)[0];
            if (firstKey) setActiveTab(firstKey);
          }
        }
        if (mounted && Array.isArray(historyData?.history)) {
          setMaintenanceHistory([...historyData.history].reverse());
        }
      })
      .catch((err) => {
        console.warn('Failed to load current policies from backend:', err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  const currentPolicy = manifest?.policies?.[activeTab];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md animate-fadeIn"
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] shadow-[var(--shadow-panel)] overflow-hidden animate-scaleUp"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 bg-[var(--surface-2)] border-b border-[var(--line)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--gold-tint)] text-[var(--gold)] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base md:text-lg font-heading font-semibold text-[var(--ink)]">
                  Site Legal &amp; Compliance Hub
                </h3>
                {manifest && (
                  <span className="text-xs font-mono text-[var(--success)] font-semibold">
                    · {manifest.effectiveYear} Active
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--ink-2)]">
                Autonomous backend governance engine &bull; M R S Portfolio
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-[12px] text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface)] inline-flex items-center justify-center cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Tabs (Responsive Scrollable Row) */}
        <div className="flex items-center gap-1.5 px-4 sm:px-6 py-2.5 bg-[var(--bg)] border-b border-[var(--line)] overflow-x-auto no-scrollbar">
          {manifest?.policies &&
            (Object.values(manifest.policies) as SitePolicyItem[]).map((p) => {
              const isActive = activeTab === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActiveTab(p.id)}
                  className={`min-h-[44px] px-3.5 rounded-[10px] text-xs font-medium whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[var(--gold)] text-[var(--on-gold)] font-semibold'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  {p.title.split('&')[0].trim()}
                </button>
              );
            })}
          <button
            type="button"
            onClick={() => setActiveTab('maintenance-history')}
            className={`min-h-[44px] px-3.5 rounded-[10px] text-xs font-medium whitespace-nowrap cursor-pointer ${
              activeTab === 'maintenance-history'
                ? 'bg-[var(--gold)] text-[var(--on-gold)] font-semibold'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)]'
            }`}
          >
            Maintenance History
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-[var(--ink-2)]">
              <RefreshCw className="w-6 h-6 animate-spin text-[var(--gold)]" />
              <span className="text-xs font-mono">Synchronizing live policies from backend...</span>
            </div>
          ) : activeTab === 'maintenance-history' ? (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm sm:text-base font-heading font-semibold text-[var(--ink)]">
                    Annual Governance &amp; Maintenance Log
                  </h4>
                  <p className="text-xs text-[var(--ink-2)]">
                    Automated policy verification runs recorded by the backend engine.
                  </p>
                </div>
                {manifest?.lastMaintenanceStatus && (
                  <span className="text-xs font-mono text-[var(--gold-text)]">
                    Status: {manifest.lastMaintenanceStatus}
                  </span>
                )}
              </div>
              {maintenanceHistory.length === 0 ? (
                <p className="p-4 text-xs text-[var(--ink-2)]">No maintenance runs logged yet.</p>
              ) : (
                <div className="space-y-2">
                  {maintenanceHistory.map((entry) => (
                    <div
                      key={entry.updateId}
                      className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] space-y-1 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                        <span className="text-[var(--gold-text)] font-semibold">
                          Year {entry.year} · {entry.status}
                        </span>
                        <span className="text-[var(--ink-2)] whitespace-nowrap">
                          {new Date(entry.maintenanceExecutedAt || entry.timestamp)
                            .toISOString()
                            .replace('T', ' ')
                            .slice(0, 19)}{' '}
                          UTC
                        </span>
                      </div>
                      <p className="text-[var(--ink-2)]">{entry.summary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : currentPolicy ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--gold-text)] mb-1">
                  <span>Version {currentPolicy.version}</span>
                  <span className="text-[var(--ink-2)] whitespace-nowrap">
                    Effective {currentPolicy.lastUpdated}
                  </span>
                </div>
                <h4 className="text-base sm:text-lg font-heading font-semibold text-[var(--ink)]">
                  {currentPolicy.title}
                </h4>
                <p className="text-xs text-[var(--ink-2)] mt-1">
                  {currentPolicy.shortDescription}
                </p>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
                {currentPolicy.content.map((clause, idx) => (
                  <p key={idx} className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                    {clause}
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-[var(--ink-2)]">
              Select a policy tab above to view active legal documentation.
            </div>
          )}

          {/* Legal Compliance Standards Notice */}
          {manifest?.legalComplianceStandards && (
            <div className="mt-4 p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <div className="text-xs font-semibold text-[var(--gold-text)] mb-1.5 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5" />
                <span>Enforced International Standards ({manifest.effectiveYear})</span>
              </div>
              <p className="text-xs font-mono text-[var(--ink-2)] leading-relaxed">
                {manifest.legalComplianceStandards.join(' · ')}
              </p>
            </div>
          )}
        </div>

        {/* Footer Bar with Backend Dynamic Copyright & Maintenance Timestamp */}
        <div className="px-4 sm:px-6 py-3 bg-[var(--panel-raised)] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[var(--text-muted)] font-mono">
          <span>{manifest?.copyrightText || `© 2024–${new Date().getFullYear()} M R S. All Rights Reserved.`}</span>
          <span className="text-[var(--success-text)]">
            {manifest?.lastMaintenanceRunAt || manifest?.lastRunTimestamp
              ? `Verified ${new Date(manifest.lastMaintenanceRunAt || manifest.lastRunTimestamp).toISOString().slice(0, 10)}`
              : 'Auto-updated via backend governance'}
          </span>
        </div>
      </div>
    </div>
  );
};
