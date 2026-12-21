import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Mail,
  Send,
  Plug,
  ShieldCheck,
  Server,
} from 'lucide-react';
import { ADMIN_EMAIL } from '../lib/firebase';

interface SystemsEmailPanelProps {
  user: User;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

interface SystemHealthSnapshot {
  status?: string;
  hasKey?: boolean;
  smtpConfigured?: boolean;
  smtpAuthValid?: boolean;
  smtpStatus?: string;
  sendpulseConfigured?: boolean;
  sendpulseMcpConfigured?: boolean;
  sqlConfigured?: boolean;
  destinationEmail?: string;
}

interface SystemReadySnapshot {
  ready?: boolean;
  storageWritable?: boolean;
  gravatarLoaded?: boolean;
  aiReady?: boolean;
}

interface PersonaConfigSnapshot {
  personaConfigured?: boolean;
  mode?: string;
}

interface GravatarStatusSnapshot {
  backgroundDaemonActive?: boolean;
  verifiedAccountsCount?: number;
  featuredProjectsCount?: number;
}

interface PolicyHistorySnapshot {
  effectiveYear?: number;
  lastMaintenanceStatus?: string;
  lastMaintenanceRunAt?: string;
}

interface McpVerifyResult {
  connected?: boolean;
  url?: string;
  protocolVersion?: string;
  toolCount?: number;
  account?: {
    userInfo?: unknown;
    resources?: Record<string, { ok: boolean; error?: string }>;
  };
}

interface McpToolSummary {
  name: string;
  description?: string;
}

function StatusRow({
  label,
  ok,
  detail,
}: {
  label: string;
  ok: boolean;
  detail: string;
}) {
  return (
    <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[var(--text)] truncate">{label}</p>
        <p className="text-[11px] font-mono text-[var(--text-secondary)] truncate">{detail}</p>
      </div>
      <span
        className={`shrink-0 inline-flex items-center gap-1 text-[11px] font-mono font-semibold ${
          ok ? 'text-[var(--success-text)]' : 'text-[var(--text-muted)]'
        }`}
      >
        {ok ? (
          <CheckCircle2 className="w-3.5 h-3.5" />
        ) : (
          <AlertCircle className="w-3.5 h-3.5" />
        )}
        <span>{ok ? 'Ready' : 'Setup'}</span>
      </span>
    </div>
  );
}

export const SystemsEmailPanel: React.FC<SystemsEmailPanelProps> = ({ user, onNotify }) => {
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState<SystemHealthSnapshot | null>(null);
  const [ready, setReady] = useState<SystemReadySnapshot | null>(null);
  const [persona, setPersona] = useState<PersonaConfigSnapshot | null>(null);
  const [gravatar, setGravatar] = useState<GravatarStatusSnapshot | null>(null);
  const [policies, setPolicies] = useState<PolicyHistorySnapshot | null>(null);

  // SendPulse REST actions
  const [spVerifying, setSpVerifying] = useState(false);
  const [spVerifyMessage, setSpVerifyMessage] = useState<string | null>(null);
  const [testEmailTo, setTestEmailTo] = useState(ADMIN_EMAIL);
  const [testEmailName, setTestEmailName] = useState('M R S');
  const [spSending, setSpSending] = useState(false);
  const [spSendMessage, setSpSendMessage] = useState<string | null>(null);

  // SendPulse MCP actions
  const [mcpVerifying, setMcpVerifying] = useState(false);
  const [mcpResult, setMcpResult] = useState<McpVerifyResult | null>(null);
  const [mcpError, setMcpError] = useState<string | null>(null);
  const [mcpToolsLoading, setMcpToolsLoading] = useState(false);
  const [mcpTools, setMcpTools] = useState<McpToolSummary[]>([]);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const [hRes, rRes, pRes, gRes, polRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/ready'),
        fetch('/api/persona/config'),
        fetch('/api/gravatar/status'),
        fetch('/api/policies/history'),
      ]);

      if (hRes.ok) setHealth((await hRes.json()) as SystemHealthSnapshot);
      if (rRes.ok) setReady((await rRes.json()) as SystemReadySnapshot);
      if (pRes.ok) setPersona((await pRes.json()) as PersonaConfigSnapshot);
      if (gRes.ok) setGravatar((await gRes.json()) as GravatarStatusSnapshot);
      if (polRes.ok) setPolicies((await polRes.json()) as PolicyHistorySnapshot);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to refresh system overview.');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const getAdminHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const idToken = await user.getIdToken();
    return {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    };
  }, [user]);

  const handleVerifySendPulse = async () => {
    setSpVerifying(true);
    setSpVerifyMessage(null);
    try {
      const headers = await getAdminHeaders();
      const res = await fetch('/api/email/sendpulse-verify', { headers });
      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
        user?: Record<string, unknown>;
      };
      if (!res.ok || !data.success) {
        const msg = data.error || `HTTP ${res.status}`;
        setSpVerifyMessage(`Error: ${msg}`);
        onNotify('error', msg);
        return;
      }
      const accountLabel =
        typeof data.user?.email === 'string' ? data.user.email : 'Authenticated';
      const msg = `SendPulse Bearer auth verified (${accountLabel}).`;
      setSpVerifyMessage(msg);
      onNotify('success', msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SendPulse verification failed.';
      setSpVerifyMessage(`Error: ${msg}`);
      onNotify('error', msg);
    } finally {
      setSpVerifying(false);
    }
  };

  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = testEmailTo.trim();
    if (!email) return;

    setSpSending(true);
    setSpSendMessage(null);
    try {
      const headers = await getAdminHeaders();
      const res = await fetch('/api/email/sendpulse-test', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          email,
          ...(testEmailName.trim() ? { name: testEmailName.trim() } : {}),
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        id?: string;
        error?: string;
      };
      if (!res.ok || !data.success) {
        const msg = data.error || `HTTP ${res.status}`;
        setSpSendMessage(`Error: ${msg}`);
        onNotify('error', msg);
        return;
      }
      const msg = `Test email queued via SendPulse${data.id ? ` (ID: ${data.id})` : ''}.`;
      setSpSendMessage(msg);
      onNotify('success', msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send SendPulse test email.';
      setSpSendMessage(`Error: ${msg}`);
      onNotify('error', msg);
    } finally {
      setSpSending(false);
    }
  };

  const handleVerifyMcp = async () => {
    setMcpVerifying(true);
    setMcpError(null);
    setMcpResult(null);
    try {
      const headers = await getAdminHeaders();
      const res = await fetch('/api/mcp/sendpulse/verify', { headers });
      const data = (await res.json()) as McpVerifyResult & {
        success?: boolean;
        error?: string;
      };
      if (!res.ok || !data.success) {
        const msg = data.error || `HTTP ${res.status}`;
        setMcpError(msg);
        onNotify('error', msg);
        return;
      }
      setMcpResult(data);
      onNotify('success', `SendPulse MCP connected (${data.toolCount ?? 0} tools).`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SendPulse MCP verification failed.';
      setMcpError(msg);
      onNotify('error', msg);
    } finally {
      setMcpVerifying(false);
    }
  };

  const handleListMcpTools = async () => {
    setMcpToolsLoading(true);
    setMcpError(null);
    try {
      const headers = await getAdminHeaders();
      const res = await fetch('/api/mcp/sendpulse/tools', { headers });
      const data = (await res.json()) as {
        success?: boolean;
        tools?: McpToolSummary[];
        error?: string;
      };
      if (!res.ok || !data.success) {
        const msg = data.error || `HTTP ${res.status}`;
        setMcpError(msg);
        onNotify('error', msg);
        return;
      }
      setMcpTools(Array.isArray(data.tools) ? data.tools : []);
      onNotify('success', `Loaded ${data.tools?.length ?? 0} SendPulse MCP tools.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to list MCP tools.';
      setMcpError(msg);
      onNotify('error', msg);
    } finally {
      setMcpToolsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Matrix */}
      <div className="p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-[var(--gold)]" />
            <h3 className="text-base font-heading font-bold text-[var(--text)]">
              Integrated Systems Readiness
            </h3>
          </div>
          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <StatusRow
            label="Gemini AI & Search"
            ok={Boolean(health?.hasKey && ready?.aiReady)}
            detail={health?.hasKey ? 'Server key active' : 'Missing GEMINI_API_KEY'}
          />
          <StatusRow
            label="Gmail SMTP"
            ok={Boolean(health?.smtpConfigured && health?.smtpAuthValid)}
            detail={`${health?.smtpStatus || 'unknown'} · ${health?.destinationEmail || ADMIN_EMAIL}`}
          />
          <StatusRow
            label="SendPulse REST API"
            ok={Boolean(health?.sendpulseConfigured)}
            detail={health?.sendpulseConfigured ? 'Bearer API key set' : 'Missing SENDPULSE_API_KEY'}
          />
          <StatusRow
            label="SendPulse MCP Server"
            ok={Boolean(health?.sendpulseMcpConfigured)}
            detail={
              health?.sendpulseMcpConfigured
                ? 'Headless credentials set'
                : 'Add SENDPULSE_CLIENT_ID & SECRET'
            }
          />
          <StatusRow
            label="SQL Persistence"
            ok={Boolean(health?.sqlConfigured)}
            detail={health?.sqlConfigured ? 'Connection configured' : 'Optional SQL unset'}
          />
          <StatusRow
            label="Storage & Files"
            ok={Boolean(ready?.storageWritable)}
            detail={ready?.storageWritable ? 'Writable data volume' : 'Read-only check failed'}
          />
          <StatusRow
            label="Face Verification"
            ok={Boolean(persona)}
            detail={
              persona?.personaConfigured
                ? 'Hosted Persona API active'
                : 'Automatic vision mode'
            }
          />
          <StatusRow
            label="Gravatar Live Sync"
            ok={Boolean(gravatar?.backgroundDaemonActive)}
            detail={`${gravatar?.verifiedAccountsCount ?? 0} accounts · ${gravatar?.featuredProjectsCount ?? 0} projects`}
          />
          <StatusRow
            label="Policy Governance"
            ok={Boolean(policies?.effectiveYear)}
            detail={`Year ${policies?.effectiveYear ?? '—'} · ${policies?.lastMaintenanceStatus || 'pending'}`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SendPulse REST Email Control */}
        <div className="p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-[var(--gold)]" />
            <h3 className="text-base font-heading font-bold text-[var(--text)]">
              SendPulse REST Email Controls
            </h3>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Uses <span className="font-mono">SENDPULSE_API_KEY</span> with automatic Base64 HTML encoding and optional <span className="font-mono">reply_to</span>.
          </p>

          <button
            type="button"
            onClick={handleVerifySendPulse}
            disabled={spVerifying}
            className="px-4 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--gold)]" />
            <span>{spVerifying ? 'Verifying...' : 'Verify Bearer Auth'}</span>
          </button>

          {spVerifyMessage && (
            <p className="text-xs font-mono p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text-secondary)] break-words">
              {spVerifyMessage}
            </p>
          )}

          <form onSubmit={handleSendTestEmail} className="space-y-3 pt-2 border-t border-[var(--border)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-mono text-[var(--text-secondary)] block">
                  Test Recipient Email
                </label>
                <input
                  type="email"
                  required
                  value={testEmailTo}
                  onChange={(e) => setTestEmailTo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--text)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-mono text-[var(--text-secondary)] block">
                  Recipient Name (optional)
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={testEmailName}
                  onChange={(e) => setTestEmailName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--text)]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={spSending}
              className="px-4 py-2 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{spSending ? 'Sending...' : 'Send Test Email'}</span>
            </button>

            {spSendMessage && (
              <p className="text-xs font-mono p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text-secondary)] break-words">
                {spSendMessage}
              </p>
            )}
          </form>
        </div>

        {/* SendPulse MCP Control */}
        <div className="p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
          <div className="flex items-center gap-2">
            <Plug className="w-4 h-4 text-[var(--gold)]" />
            <h3 className="text-base font-heading font-bold text-[var(--text)]">
              SendPulse MCP Server Controls
            </h3>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Connects to <span className="font-mono">https://mcp.sendpulse.com/mcp</span> using server-side <span className="font-mono">SENDPULSE_CLIENT_ID</span> and <span className="font-mono">SENDPULSE_CLIENT_SECRET</span> headers. Destructive and send actions require explicit confirmation.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleVerifyMcp}
              disabled={mcpVerifying}
              className="px-4 py-2 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${mcpVerifying ? 'animate-spin' : ''}`} />
              <span>{mcpVerifying ? 'Connecting...' : 'Verify & Discover Account'}</span>
            </button>

            <button
              type="button"
              onClick={handleListMcpTools}
              disabled={mcpToolsLoading}
              className="px-4 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{mcpToolsLoading ? 'Loading...' : 'List MCP Tools'}</span>
            </button>
          </div>

          {mcpError && (
            <p className="text-xs font-mono p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-[var(--danger-text)] break-words">
              {mcpError}
            </p>
          )}

          {mcpResult && (
            <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2 text-xs">
              <p className="font-semibold text-[var(--success-text)]">
                Connected · Protocol {mcpResult.protocolVersion || '—'} · {mcpResult.toolCount ?? 0} tools
              </p>
              {mcpResult.account?.resources && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
                  {(
                    Object.entries(mcpResult.account.resources) as Array<
                      [string, { ok: boolean; error?: string }]
                    >
                  ).map(([toolName, state]) => (
                    <div key={toolName} className="truncate">
                      {state.ok ? '✓' : '•'} {toolName}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {mcpTools.length > 0 && (
            <div className="max-h-48 overflow-y-auto p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1.5">
              {mcpTools.map((tool) => (
                <div key={tool.name} className="text-[11px]">
                  <span className="font-mono font-semibold text-[var(--gold)]">{tool.name}</span>
                  {tool.description && (
                    <span className="text-[var(--text-secondary)]"> — {tool.description}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
