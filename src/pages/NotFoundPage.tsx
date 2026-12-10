import React from 'react';
import { HelpCircle, ArrowLeft, ShieldAlert } from 'lucide-react';

interface NotFoundPageProps {
  requestedPath: string;
  showOwnerSignInTrigger?: boolean;
  onOwnerGoogleSignIn?: () => void;
  authError?: string | null;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  requestedPath,
  showOwnerSignInTrigger = false,
  onOwnerGoogleSignIn,
  authError,
}) => {
  return (
    <article className="max-w-3xl p-6 sm:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-5">
      <div className="flex items-center gap-2 text-xs font-mono text-[var(--gold)] font-semibold uppercase tracking-wider">
        <HelpCircle className="w-4 h-4 shrink-0" />
        <span>404 · Page Not Found</span>
      </div>

      <h2 className="text-2xl font-heading font-bold text-[var(--text)]">
        This page could not be found
      </h2>

      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
        The requested path <code className="text-[var(--gold)]">{requestedPath}</code> does not exist or is restricted. Use the directory below to continue browsing Mahbubur Rahman Shahin&rsquo;s portfolio.
      </p>

      <div className="flex flex-wrap gap-2.5 text-xs font-mono pt-1">
        <a
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Home</span>
        </a>
        <a
          href="/services"
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--gold)] hover:border-[var(--border-strong)]"
        >
          Services
        </a>
        <a
          href="/platforms"
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--gold)] hover:border-[var(--border-strong)]"
        >
          Projects &amp; Platforms
        </a>
        <a
          href="/updates"
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--gold)] hover:border-[var(--border-strong)]"
        >
          Lab Updates
        </a>
        <a
          href="/contact"
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--gold)] hover:border-[var(--border-strong)]"
        >
          Contact
        </a>
      </div>

      {showOwnerSignInTrigger && onOwnerGoogleSignIn && (
        <div className="pt-5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono text-[var(--text-muted)]">
          <span>Portfolio administrator verification:</span>
          <button
            type="button"
            onClick={onOwnerGoogleSignIn}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--gold)] inline-flex items-center gap-1.5 cursor-pointer self-start"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[var(--gold)]" />
            <span>Sign in with Google</span>
          </button>
        </div>
      )}

      {authError && (
        <p className="text-xs font-mono text-[var(--danger-text)]">{authError}</p>
      )}
    </article>
  );
};
