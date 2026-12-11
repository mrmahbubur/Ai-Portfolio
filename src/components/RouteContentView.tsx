import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Globe,
  Mail,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { BioProfile } from '../types';
import {
  GUIDES_CATALOG,
  SITE_CONTACT_EMAIL,
  SITE_CONTACT_PHONE,
  SITE_COUNTS,
  SITE_LAST_UPDATED_HUMAN,
  SITE_OWNER_NAME,
  SiteRouteMetadata,
  getPlatformSlug,
} from '../seo/siteCatalog';
import { SPONSOR_AD_LINKS } from '../data/sponsors';
import {
  sanitizeSafeHref,
  sanitizeMailtoHref,
  sanitizePhoneHref,
  isValidEmailAddress,
  sanitizeSingleLineText,
  sanitizeEmailInput,
  sanitizeMultilineText,
  INPUT_LIMITS,
} from '../utils/inputSanitization';
import { WebsiteThumbnail } from './WebsiteThumbnail';
import { AdSlot } from './AdSlot';
import { Container } from './Container';
import { LabPage } from '../pages/LabPage';
import { DataDeletionPage } from '../pages/DataDeletionPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProjectDetailPage } from '../pages/ProjectDetailPage';
import { AdminDashboard } from '../admin/AdminDashboard';
import { LabUpdateEntry, SiteSettingsData, DEFAULT_SITE_SETTINGS } from '../data/portfolioConfig';
import { LabUpdateInput } from '../hooks/useLabUpdates';

interface RouteContentViewProps {
  routeMeta: SiteRouteMetadata;
  profile: BioProfile;
  labUpdates?: LabUpdateEntry[];
  labLoading?: boolean;
  hasFirestoreDocs?: boolean;
  siteSettings?: SiteSettingsData;
  onCreateUpdate?: (input: LabUpdateInput) => Promise<string | undefined>;
  onEditUpdate?: (id: string, input: LabUpdateInput, existingCreatedAt?: string) => Promise<void>;
  onRemoveUpdate?: (id: string) => Promise<void>;
  onUploadUpdateImage?: (file: File) => Promise<string>;
  onSeedStarterUpdates?: () => Promise<void>;
  onSaveSettings?: (partial: Partial<SiteSettingsData>) => Promise<SiteSettingsData | undefined>;
  onUploadCvPdf?: (file: File, onProgress?: (pct: number) => void) => Promise<SiteSettingsData>;
  onSectionClick?: (key: string) => void;
  onOpenChat?: () => void;
  onSendInquiry: (name: string, email: string, note: string) => Promise<any> | void;
}

export const RouteContentView: React.FC<RouteContentViewProps> = ({
  routeMeta,
  profile,
  labUpdates = [],
  labLoading = false,
  hasFirestoreDocs = false,
  siteSettings = DEFAULT_SITE_SETTINGS,
  onCreateUpdate = async () => undefined,
  onEditUpdate = async () => {},
  onRemoveUpdate = async () => {},
  onUploadUpdateImage = async () => '',
  onSeedStarterUpdates = async () => {},
  onSaveSettings = async () => undefined,
  onUploadCvPdf = async () => DEFAULT_SITE_SETTINGS,
  onSectionClick,
  onOpenChat,
  onSendInquiry,
}) => {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactFieldErrors, setContactFieldErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});

  const recipientEmail = isValidEmailAddress(profile.socials?.email || '')
    ? sanitizeEmailInput(profile.socials?.email)
    : SITE_CONTACT_EMAIL;

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);
    const name = sanitizeSingleLineText(contactName, INPUT_LIMITS.NAME_MAX);
    const email = sanitizeEmailInput(contactEmail, INPUT_LIMITS.EMAIL_MAX);
    const message = sanitizeMultilineText(contactMessage, INPUT_LIMITS.MESSAGE_MAX);

    const nextErrors: { name?: string; email?: string; message?: string } = {};
    if (!name) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!isValidEmailAddress(email)) {
      nextErrors.email = 'Please provide a valid email address.';
    }
    if (!message) {
      nextErrors.message = 'Please enter your message or IT support details.';
    }

    setContactFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setContactError(Object.values(nextErrors)[0] || null);
      return;
    }

    setContactStatus('sending');
    const result = await onSendInquiry(name, email, message);
    if (result && result.success === false) {
      setContactStatus('error');
      setContactError(result.error || 'Could not dispatch inquiry.');
      return;
    }
    setContactStatus('sent');
    setContactName('');
    setContactEmail('');
    setContactMessage('');
    setContactFieldErrors({});
  };

  const servicesList = profile.whatICanHelpWith || [];
  const projectsList = profile.projects || [];

  const getHeaderEyebrow = () => {
    switch (routeMeta.pageType) {
      case 'about':
        return 'Identity & Operational Transparency';
      case 'services':
        return 'Remote Support & Operations';
      case 'platforms':
        return 'Live Digital Ventures Directory';
      case 'platform-detail':
        return routeMeta.platform?.badge || routeMeta.platform?.category || 'Verified Platform';
      case 'guides':
        return 'Search-Ready Technical Library';
      case 'guide-detail':
        return routeMeta.guide?.isTemplate ? 'Reusable Tutorial Template' : 'Practical IT Guide';
      case 'updates':
        return 'Lab · New Inventions & Updates';
      case 'contact':
        return 'Direct Consultation Desk';
      case 'privacy':
        return 'Data Governance & Privacy';
      case 'terms':
        return 'Usage Terms & Governance';
      case 'data-deletion':
        return 'Biometric Face Verification & Privacy';
      case 'disclosure':
        return 'Sponsored & Partner Transparency';
      case 'admin':
        return '404 · Route Directory';
      default:
        return '404 · Route Directory';
    }
  };

  const headerTitle =
    routeMeta.pageType === 'guide-detail' && routeMeta.guide
      ? routeMeta.guide.title
      : routeMeta.h1;

  return (
    <div className="w-full min-h-[75vh] bg-[var(--bg)] text-[var(--text)]">
      {/* Unified Architectural Subpage Header Band */}
      <header className="w-full architectural-grid bg-[var(--bg-elevated)] border-b border-[var(--border)]">
        <Container className="py-10 sm:py-12 space-y-6">
          {/* Top Breadcrumb & Home Return */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--text-muted)] min-w-0"
            >
              {routeMeta.breadcrumbs.map((crumb, idx) => {
                const isLast = idx === routeMeta.breadcrumbs.length - 1;
                return (
                  <React.Fragment key={crumb.path}>
                    {idx > 0 && <span aria-hidden="true">/</span>}
                    {isLast ? (
                      <span className="text-[var(--text)] font-medium">{crumb.name}</span>
                    ) : (
                      <a href={crumb.path} className="text-[var(--gold)] hover:underline min-h-[44px] inline-flex items-center">
                        {crumb.name}
                      </a>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>

            <a
              href="/"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--gold)] transition-colors shadow-[var(--shadow-card)] whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Interactive Portfolio Home</span>
            </a>
          </div>

          <div className="max-w-4xl space-y-3">
            <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider block">
              {getHeaderEyebrow()}
            </span>
            <h1
              className="text-3xl sm:text-4xl lg:text-[2.75rem] font-heading font-bold tracking-tight text-[var(--text)] leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              {headerTitle}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs font-mono text-[var(--text-muted)]">
              <span>Operated by {SITE_OWNER_NAME}</span>
              <span aria-hidden="true">·</span>
              <span>
                Last updated:{' '}
                <time dateTime={routeMeta.lastUpdated}>{routeMeta.lastUpdated}</time>
              </span>
              {routeMeta.pageType === 'services' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--gold)]">{servicesList.length} Core Offerings</span>
                </>
              )}
              {routeMeta.pageType === 'platforms' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--gold)]">{projectsList.length} Verified Platforms</span>
                </>
              )}
              {routeMeta.pageType === 'guides' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--gold)]">{SITE_COUNTS.guides} Guides &amp; Templates</span>
                </>
              )}
              {routeMeta.pageType === 'guide-detail' && routeMeta.guide && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Published{' '}
                    <time dateTime={routeMeta.guide.publishedDate}>
                      {routeMeta.guide.publishedDate}
                    </time>
                  </span>
                </>
              )}
              {routeMeta.pageType === 'disclosure' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--gold)]">
                    {SPONSOR_AD_LINKS.length} Active Partners
                  </span>
                </>
              )}
            </div>
          </div>
        </Container>
      </header>

      {/* Main Subpage Content */}
      <Container className="py-12 sm:py-16 space-y-12">
        {/* ABOUT PAGE */}
        {routeMeta.pageType === 'about' && (
          <article className="space-y-8">
            <section className="p-6 sm:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-3">
              <span className="text-[11px] font-mono text-[var(--gold)] uppercase tracking-wider block">
                Executive Overview
              </span>
              <h2 className="text-xl font-heading font-bold text-[var(--text)]">Direct Summary</h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-4xl">
                M R S is an independent Certified IT Support Professional, Remote Administrator, Documentation Specialist, and Web Manager delivering practical troubleshooting, Microsoft 365 workflow organization, and web operations across global time zones since 2018.
              </p>
            </section>

            <section className="rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border)] overflow-hidden">
              <div className="p-6 sm:p-7 space-y-3">
                <h2 className="text-lg font-heading font-bold text-[var(--text)]">
                  Who Runs This Website &amp; Why It Exists
                </h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  This hub is owned and maintained by M R S (
                  <a href={`mailto:${recipientEmail}`} className="text-[var(--gold)] hover:underline">
                    {recipientEmail}
                  </a>
                  ) to unify remote IT support services ({servicesList.length} core offerings),{' '}
                  {projectsList.length} live digital platforms, technical guides, and verified identity records in one accessible place.
                </p>
              </div>

              <div className="p-6 sm:p-7 space-y-3 bg-[var(--bg-elevated)]/45">
                <h2 className="text-lg font-heading font-bold text-[var(--text)]">
                  Working Languages &amp; Reach
                </h2>
                <ul className="divide-y divide-[var(--border)]/60 text-sm text-[var(--text-secondary)]">
                  {(profile.languages || []).map((lang) => (
                    <li key={lang.name} className="flex items-center justify-between py-2.5 first:pt-1 last:pb-0">
                      <span className="font-medium text-[var(--text)]">{lang.name}</span>
                      <span className="font-mono text-xs text-[var(--gold)]">{lang.level}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="p-6 sm:p-7 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
              <h2 className="text-lg font-heading font-bold text-[var(--text)]">
                Verified Public Profiles
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs font-mono">
                {[
                  { label: 'Gravatar Hub', url: profile.socials.gravatarUrl },
                  { label: 'LinkedIn', url: profile.socials.linkedinUrl },
                  { label: 'GitHub', url: profile.socials.githubUrl },
                  { label: 'X (Twitter)', url: profile.socials.xUrl },
                  { label: 'Bluesky', url: profile.socials.blueskyUrl },
                  { label: 'WordPress', url: profile.socials.wordpressUrl },
                  { label: 'Blogger Tech Blog', url: 'https://mrxshahin.blogspot.com/' },
                ].map((acc) => (
                  <a
                    key={acc.label}
                    href={sanitizeSafeHref(acc.url) || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--text)] hover:text-[var(--gold)] transition-colors"
                  >
                    <span className="truncate">{acc.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
                  </a>
                ))}
              </div>
            </section>
          </article>
        )}

        {/* SERVICES PAGE */}
        {routeMeta.pageType === 'services' && (
          <article className="space-y-8">
            <section className="p-6 sm:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-3">
              <span className="text-[11px] font-mono text-[var(--gold)] uppercase tracking-wider block">
                Capabilities Summary
              </span>
              <h2 className="text-xl font-heading font-bold text-[var(--text)]">Direct Summary</h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-4xl">
                M R S delivers {servicesList.length} focused remote capabilities covering Windows and Android troubleshooting, Wi-Fi and browser fixes, Microsoft 365 document workflows, WordPress and Blogger administration, and clear technical writing. Designed for remote founders, distributed teams, and everyday PC or mobile users who need dependable resolution without full-time overhead.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-heading font-bold text-[var(--text)]">
                Core Service Areas ({servicesList.length})
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {servicesList.map((svc, idx) => (
                  <li
                    key={idx}
                    className="p-4 sm:p-5 rounded-xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] flex items-start gap-3"
                  >
                    <span className="font-mono text-xs font-bold text-[var(--gold)] pt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="text-sm text-[var(--text)] leading-relaxed">{svc}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="p-6 sm:p-7 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4 overflow-x-auto">
              <h2 className="text-xl font-heading font-bold text-[var(--text)]">
                Service Scope Comparison
              </h2>
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--gold)] font-mono">
                    <th className="py-2.5 pr-4">Category</th>
                    <th className="py-2.5 pr-4">Primary Tools</th>
                    <th className="py-2.5">Deliverable Focus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/60 text-[var(--text-secondary)]">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[var(--text)]">
                      IT Support &amp; Troubleshooting
                    </td>
                    <td className="py-3 pr-4">Windows PC, Android, Wi-Fi, Browsers</td>
                    <td className="py-3">Remote diagnostics, error isolation, clean setup</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[var(--text)]">
                      Virtual Assistance &amp; Office
                    </td>
                    <td className="py-3 pr-4">Microsoft Word, Excel, PowerPoint, Email</td>
                    <td className="py-3">Formatting, data cleanup, correspondence</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[var(--text)]">
                      Web &amp; Content Operations
                    </td>
                    <td className="py-3 pr-4">WordPress, Blogger CMS, SEO, QA</td>
                    <td className="py-3">Publishing, structural hygiene, link maintenance</td>
                  </tr>
                </tbody>
              </table>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-heading font-bold text-[var(--text)]">
                Frequently Asked Questions
              </h2>
              <details
                open
                className="p-5 rounded-xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)]"
              >
                <summary className="font-semibold text-sm cursor-pointer text-[var(--text)]">
                  How are remote IT support and administrative services delivered?
                </summary>
                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  Services are delivered remotely across global time zones via email ({recipientEmail}), structured troubleshooting checklists, and scheduled Calendly consultations.
                </p>
              </details>
              <details
                open
                className="p-5 rounded-xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)]"
              >
                <summary className="font-semibold text-sm cursor-pointer text-[var(--text)]">
                  Which operating systems and tools does M R S support?
                </summary>
                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  Windows PC troubleshooting, Android utilities, major browsers, Wi-Fi connectivity, Microsoft 365 (Word, Excel, PowerPoint), WordPress, and Blogger CMS.
                </p>
              </details>
            </section>

            <AdSlot format="728x90" contextZone="credentials-productivity" initialIndex={0} />
          </article>
        )}

        {/* PLATFORMS INDEX PAGE */}
        {routeMeta.pageType === 'platforms' && (
          <article className="space-y-8">
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-4xl">
              Browse all {projectsList.length} live platforms maintained by M R S across IT services, high-definition streaming, software utilities, encrypted collaboration, e-commerce, charity, tech publishing, and AI tools. Select any platform to read its dedicated overview, comparison metadata, and FAQ.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch">
              {projectsList.map((proj) => {
                const slug = getPlatformSlug(proj);
                const liveUrl = sanitizeSafeHref(proj.link) || 'https://gravatar.com/mrxshahin';
                return (
                  <div
                    key={proj.id}
                    className="p-5 sm:p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] flex flex-col gap-4 transition-colors min-w-0"
                  >
                    <div className="space-y-3 min-w-0">
                      <WebsiteThumbnail
                        url={liveUrl}
                        title={proj.title}
                        badge={proj.badge || proj.category}
                        customImage={proj.customThumbnail}
                        className="rounded-xl overflow-hidden"
                      />
                      <span className="text-xs font-mono text-[var(--gold)] uppercase tracking-[0.08em] block">
                        {proj.category}
                      </span>
                      <h2 className="text-lg font-heading font-bold text-[var(--text)] leading-[1.3] line-clamp-2">
                        <a
                          href={`/platforms/${slug}`}
                          className="hover:text-[var(--gold)] transition-colors"
                        >
                          {proj.title}
                        </a>
                      </h2>
                      <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.65] line-clamp-3">
                        {proj.description}
                      </p>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-4 border-t border-[var(--border)]/60">
                      <a
                        href={`/platforms/${slug}`}
                        className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[var(--gold)] hover:underline whitespace-nowrap"
                      >
                        Details &amp; FAQ
                      </a>
                      <a
                        href={liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        <span>Visit Live</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            <AdSlot format="728x90" contextZone="projects-media" initialIndex={0} />
          </article>
        )}

        {/* LAB UPDATES PAGE */}
        {routeMeta.pageType === 'updates' && (
          <LabPage
            updates={labUpdates}
            loading={labLoading}
            hasFirestoreDocs={hasFirestoreDocs}
          />
        )}

        {/* PLATFORM / PROJECT DETAIL PAGE */}
        {routeMeta.pageType === 'platform-detail' && routeMeta.platform && (
          <article className="space-y-8">
            <ProjectDetailPage project={routeMeta.platform} onSectionClick={onSectionClick} />

            <section className="p-5 sm:p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-3 overflow-x-auto min-w-0">
              <h2 className="text-lg font-heading font-bold text-[var(--text)]">
                Who It Is For &amp; Specifications
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-prose">
                Recommended for visitors exploring {routeMeta.platform.tags.join(', ')}.
              </p>
              <table className="w-full text-left text-xs sm:text-sm border-collapse mt-3">
                <tbody className="divide-y divide-[var(--border)]/60">
                  <tr>
                    <td className="py-2.5 pr-4 font-mono text-[var(--text-muted)]">Category</td>
                    <td className="py-2.5 font-medium text-[var(--text)]">
                      {routeMeta.platform.category}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-mono text-[var(--text-muted)]">Focus Tags</td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {routeMeta.platform.tags.join(', ')}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-mono text-[var(--text-muted)]">Live Destination</td>
                    <td className="py-2.5">
                      <a
                        href={sanitizeSafeHref(routeMeta.platform.link) || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--gold)] hover:underline break-all"
                      >
                        {routeMeta.platform.link}
                      </a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-heading font-bold text-[var(--text)]">
                Frequently Asked Questions
              </h2>
              <details
                open
                className="p-5 rounded-xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)]"
              >
                <summary className="font-semibold text-sm cursor-pointer text-[var(--text)]">
                  Who is {routeMeta.platform.title} built for?
                </summary>
                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {routeMeta.platform.title} falls under {routeMeta.platform.category} and serves users seeking {routeMeta.platform.description}
                </p>
              </details>
              <details
                open
                className="p-5 rounded-xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)]"
              >
                <summary className="font-semibold text-sm cursor-pointer text-[var(--text)]">
                  How do I access {routeMeta.platform.title}?
                </summary>
                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  Use the &ldquo;Open Live Platform&rdquo; link above to visit{' '}
                  {routeMeta.platform.link} directly.
                </p>
              </details>
            </section>
          </article>
        )}

        {/* GUIDES INDEX PAGE */}
        {routeMeta.pageType === 'guides' && (
          <article className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch">
              {GUIDES_CATALOG.map((guide) => (
                <article
                  key={guide.slug}
                  className="p-5 sm:p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] flex flex-col gap-4 transition-colors min-w-0"
                >
                  <div className="space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--text-muted)]">
                      <span className="text-[var(--gold)]">
                        {guide.isTemplate ? 'Reusable Template' : 'Practical Guide'}
                      </span>
                      <span>
                        Updated <time dateTime={guide.updatedDate}>{guide.updatedDate}</time>
                      </span>
                    </div>
                    <h2 className="text-xl font-heading font-bold text-[var(--text)] leading-[1.3]">
                      <a
                        href={`/guides/${guide.slug}`}
                        className="hover:text-[var(--gold)] transition-colors"
                      >
                        {guide.title}
                      </a>
                    </h2>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.65] line-clamp-3">
                      {guide.directAnswer}
                    </p>
                  </div>
                  <div className="mt-auto pt-4 border-t border-[var(--border-subtle)]">
                    <a
                      href={`/guides/${guide.slug}`}
                      className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold)] hover:underline whitespace-nowrap"
                    >
                      <BookOpen className="w-4 h-4 shrink-0" />
                      <span>Read Full Guide</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </article>
        )}

        {/* GUIDE DETAIL PAGE */}
        {routeMeta.pageType === 'guide-detail' && routeMeta.guide && (
          <article className="space-y-8 max-w-4xl">
            <section className="p-6 sm:p-7 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-2.5">
              <span className="text-[11px] font-mono text-[var(--gold)] uppercase tracking-wider block">
                Direct Answer Summary
              </span>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {routeMeta.guide.directAnswer}
              </p>
              <p className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
                <strong>Who this is for:</strong> {routeMeta.guide.audience}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-heading font-bold text-[var(--text)]">
                Step-by-Step Instructions
              </h2>
              <div className="space-y-3.5">
                {routeMeta.guide.steps.map((step) => (
                  <div
                    key={step.heading}
                    className="p-5 rounded-xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-1.5"
                  >
                    <h3 className="text-base font-heading font-semibold text-[var(--text)]">
                      {step.heading}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-3 overflow-x-auto">
              <h2 className="text-xl font-heading font-bold text-[var(--text)]">
                Comparison Table
              </h2>
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--gold)] font-mono">
                    <th className="py-2.5 pr-4">Criteria</th>
                    <th className="py-2.5 pr-4">Option A</th>
                    <th className="py-2.5">Option B</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/60 text-[var(--text-secondary)]">
                  {routeMeta.guide.comparisonRows.map((row) => (
                    <tr key={row.label}>
                      <td className="py-2.5 pr-4 font-semibold text-[var(--text)]">{row.label}</td>
                      <td className="py-2.5 pr-4">{row.optionA}</td>
                      <td className="py-2.5">{row.optionB}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-heading font-bold text-[var(--text)]">
                Frequently Asked Questions
              </h2>
              {routeMeta.guide.faqs.map((faq) => (
                <details
                  key={faq.question}
                  open
                  className="p-5 rounded-xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)]"
                >
                  <summary className="font-semibold text-sm cursor-pointer text-[var(--text)]">
                    {faq.question}
                  </summary>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </section>

            <AdSlot format="728x90" contextZone="hero-cloud" initialIndex={0} />
          </article>
        )}

        {/* CONTACT PAGE */}
        {routeMeta.pageType === 'contact' && (
          <article className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Desktop Cols 8-12 (Mobile First): Direct Channels */}
              <div className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8 p-5 sm:p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-5 min-w-0">
                <h2 className="text-lg font-heading font-bold text-[var(--text)]">Direct Channels</h2>
                <ul className="divide-y divide-[var(--border-subtle)] text-sm text-[var(--text-secondary)]">
                  <li className="flex items-center gap-3 py-3 first:pt-0 min-w-0">
                    <Mail className="w-5 h-5 text-[var(--gold)] shrink-0" />
                    <a
                      href={sanitizeMailtoHref(recipientEmail)}
                      className="text-[var(--gold)] hover:underline font-mono break-all min-w-0"
                    >
                      {recipientEmail}
                    </a>
                  </li>
                  <li className="flex items-center gap-3 py-3 min-w-0">
                    <Phone className="w-5 h-5 text-[var(--gold)] shrink-0" />
                    <a
                      href={`tel:${sanitizePhoneHref(SITE_CONTACT_PHONE)}`}
                      className="hover:text-[var(--gold)] font-mono tabular-nums"
                    >
                      {SITE_CONTACT_PHONE}
                    </a>
                  </li>
                  <li className="flex items-center gap-3 py-3 min-w-0">
                    <Calendar className="w-5 h-5 text-[var(--gold)] shrink-0" />
                    <a
                      href={sanitizeSafeHref(profile.socials.calendlyUrl) || 'https://calendly.com/mrxshahin'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--gold)] hover:underline min-h-[44px] inline-flex items-center"
                    >
                      Schedule via Calendly
                    </a>
                  </li>
                  <li className="flex items-center gap-3 py-3 last:pb-0 min-w-0">
                    <Globe className="w-5 h-5 text-[var(--gold)] shrink-0" />
                    <span>{profile.location || 'Global / Remote Availability'}</span>
                  </li>
                </ul>
              </div>

              {/* Desktop Cols 1-7 (Mobile Second): Full-Width Direct Message Form */}
              <form
                noValidate
                onSubmit={handleContactSubmit}
                className="order-2 lg:order-1 lg:col-span-7 lg:col-start-1 p-5 sm:p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4 min-w-0"
              >
                <h2 className="text-lg font-heading font-bold text-[var(--text)]">
                  Send Direct Message
                </h2>

                <div className="space-y-1.5">
                  <label htmlFor="route-contact-name" className="block text-sm font-medium text-[var(--text-secondary)]">
                    Your Name
                  </label>
                  <input
                    id="route-contact-name"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => {
                      setContactName(e.target.value);
                      if (contactFieldErrors.name) setContactFieldErrors((prev) => ({ ...prev, name: undefined }));
                      if (contactError) setContactError(null);
                    }}
                    placeholder="Alex Smith"
                    className={`w-full h-12 px-4 rounded-xl bg-[var(--bg)] border focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30 text-base text-[var(--text)] ${
                      contactFieldErrors.name
                        ? 'border-rose-500 focus:border-rose-500'
                        : 'border-[var(--border)] focus:border-[var(--gold)]'
                    }`}
                  />
                  {contactFieldErrors.name && (
                    <p role="alert" className="text-xs text-[var(--danger-text)] pt-1">
                      {contactFieldErrors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="route-contact-email" className="block text-sm font-medium text-[var(--text-secondary)]">
                    Your Email Address
                  </label>
                  <input
                    id="route-contact-email"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => {
                      setContactEmail(e.target.value);
                      if (contactFieldErrors.email) setContactFieldErrors((prev) => ({ ...prev, email: undefined }));
                      if (contactError) setContactError(null);
                    }}
                    placeholder="alex@company.com"
                    className={`w-full h-12 px-4 rounded-xl bg-[var(--bg)] border focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30 text-base text-[var(--text)] ${
                      contactFieldErrors.email
                        ? 'border-rose-500 focus:border-rose-500'
                        : 'border-[var(--border)] focus:border-[var(--gold)]'
                    }`}
                  />
                  {contactFieldErrors.email && (
                    <p role="alert" className="text-xs text-[var(--danger-text)] pt-1">
                      {contactFieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="route-contact-message" className="block text-sm font-medium text-[var(--text-secondary)]">
                    Project Brief or Support Inquiry
                  </label>
                  <textarea
                    id="route-contact-message"
                    rows={4}
                    required
                    value={contactMessage}
                    onChange={(e) => {
                      setContactMessage(e.target.value);
                      if (contactFieldErrors.message) setContactFieldErrors((prev) => ({ ...prev, message: undefined }));
                      if (contactError) setContactError(null);
                    }}
                    placeholder="How can M R S help with your IT, remote admin, or web system?"
                    className={`w-full p-4 rounded-xl bg-[var(--bg)] border focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30 text-base text-[var(--text)] min-h-[120px] ${
                      contactFieldErrors.message
                        ? 'border-rose-500 focus:border-rose-500'
                        : 'border-[var(--border)] focus:border-[var(--gold)]'
                    }`}
                  />
                  {contactFieldErrors.message && (
                    <p role="alert" className="text-xs text-[var(--danger-text)] pt-1">
                      {contactFieldErrors.message}
                    </p>
                  )}
                </div>

                {contactError && !contactFieldErrors.name && !contactFieldErrors.email && !contactFieldErrors.message && (
                  <p role="alert" className="text-xs text-[var(--danger-text)]">{contactError}</p>
                )}

                {contactStatus === 'sent' && (
                  <p className="text-sm text-[var(--success-text)] flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>Inquiry logged cleanly for {recipientEmail}.</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={contactStatus === 'sending'}
                  className="w-full sm:w-auto h-12 px-6 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
                >
                  {contactStatus === 'sending' ? (
                    <RefreshCw className="w-5 h-5 animate-spin shrink-0" />
                  ) : (
                    <Send className="w-5 h-5 shrink-0" />
                  )}
                  <span>Send Direct Message</span>
                </button>
              </form>
            </div>
          </article>
        )}

        {/* PRIVACY POLICY PAGE */}
        {routeMeta.pageType === 'privacy' && (
          <article className="max-w-4xl p-6 sm:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
            <h2 className="text-xl font-heading font-bold text-[var(--text)]">
              Data Collection &amp; Handling
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              M R S Portfolio collects only what is necessary to answer contact inquiries, manage optional email newsletter subscriptions, and process voluntary CV identity verification requests.
            </p>
            <ul className="space-y-2.5 text-sm text-[var(--text-secondary)] list-disc pl-5">
              <li>
                Contact submissions are sent directly to {recipientEmail} for client communication.
              </li>
              <li>
                Optional subscriber sign-ups store your name and email solely to deliver new platform updates with instant opt-out.
              </li>
              <li>
                Google Tag Manager &amp; Google Analytics 4 record aggregate page and partner link metrics; outbound ad links carry{' '}
                <code className="text-[var(--gold)]">rel="sponsored noopener"</code>.
              </li>
              <li>No personal data or verification captures are ever sold to data brokers.</li>
              <li>
                To request export or deletion of any inquiry or account record, email{' '}
                <a href={sanitizeMailtoHref(recipientEmail)} className="text-[var(--gold)] hover:underline">
                  {recipientEmail}
                </a>
                .
              </li>
            </ul>
          </article>
        )}

        {/* TERMS OF SERVICE PAGE */}
        {routeMeta.pageType === 'terms' && (
          <article className="max-w-4xl p-6 sm:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
            <h2 className="text-xl font-heading font-bold text-[var(--text)]">
              Access &amp; Engagement Rules
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Public access to portfolio pages, live directory listings, and technical guides is free. Paid or scoped remote IT support and web administration engagements are agreed separately in writing via {recipientEmail}.
            </p>
            <ul className="space-y-2.5 text-sm text-[var(--text-secondary)] list-disc pl-5">
              <li>
                Visitors may not misrepresent downloadable Executive CV credentials or scrape private contact endpoints.
              </li>
              <li>
                External websites and third-party partner services are governed by their respective owners and policies.
              </li>
            </ul>
          </article>
        )}

        {/* ADVERTISING & AFFILIATE DISCLOSURE PAGE */}
        {routeMeta.pageType === 'disclosure' && (
          <article className="space-y-6">
            <div className="p-6 sm:p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-[var(--gold)]">
                <ShieldCheck className="w-4 h-4" />
                <span>Sponsored &amp; Affiliate Transparency</span>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-4xl">
                To keep technical troubleshooting guides, portfolio tools, and CV resources free to read, this website displays clearly labeled sponsored partner placements ({SPONSOR_AD_LINKS.length} verified slots) alongside Monetag tag verification. Following a sponsored link may earn a referral fee at no additional cost to you. All outbound advertising and partner links use{' '}
                <code className="text-[var(--gold)]">rel="sponsored noopener"</code>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SPONSOR_AD_LINKS.map((sp) => (
                <a
                  key={sp.id}
                  href={sp.url}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="p-5 rounded-2xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] flex flex-col justify-between gap-3 transition-colors"
                >
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-mono text-[var(--gold)]">
                      {sp.indexLabel} · {sp.category}
                    </span>
                    <h2 className="text-sm font-heading font-semibold text-[var(--text)]">
                      {sp.title}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {sp.summary}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-[var(--gold)] inline-flex items-center gap-1 pt-2 border-t border-[var(--border-subtle)]">
                    <span>Open Sponsored Offer (rel=&quot;sponsored&quot;)</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </span>
                </a>
              ))}
            </div>
          </article>
        )}

        {/* DATA DELETION COMPLIANCE PAGE */}
        {routeMeta.pageType === 'data-deletion' && <DataDeletionPage />}

        {/* HIDDEN ADMIN ROUTE (Shows 404 to everyone except verified mr216873@gmail.com) */}
        {routeMeta.pageType === 'admin' && (
          <AdminDashboard
            updates={labUpdates}
            settings={siteSettings}
            onCreateUpdate={onCreateUpdate}
            onEditUpdate={onEditUpdate}
            onRemoveUpdate={onRemoveUpdate}
            onUploadUpdateImage={onUploadUpdateImage}
            onSeedStarterUpdates={onSeedStarterUpdates}
            onSaveSettings={onSaveSettings}
            onUploadCvPdf={onUploadCvPdf}
          />
        )}

        {/* NOT FOUND PAGE */}
        {routeMeta.pageType === 'not-found' && (
          <NotFoundPage requestedPath={routeMeta.path} />
        )}

        {/* Shared Trust Footer */}
        <footer className="pt-12 border-t border-[var(--border)] text-xs text-[var(--text-muted)] space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-left">
            <div className="space-y-2">
              <h3 className="font-mono uppercase tracking-[0.08em] text-[var(--gold)] font-semibold">
                Explore
              </h3>
              <div className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
                <a href="/" className="min-h-[44px] inline-flex items-center hover:text-[var(--gold)]">Home</a>
                <a href="/about" className="min-h-[44px] inline-flex items-center hover:text-[var(--gold)]">About</a>
                <a href="/services" className="min-h-[44px] inline-flex items-center hover:text-[var(--gold)]">Services</a>
                <a href="/platforms" className="min-h-[44px] inline-flex items-center hover:text-[var(--gold)]">Platforms</a>
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="font-mono uppercase tracking-[0.08em] text-[var(--gold)] font-semibold">
                Resources
              </h3>
              <div className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
                <a href="/updates" className="min-h-[44px] inline-flex items-center hover:text-[var(--gold)]">Lab</a>
                <a href="/guides" className="min-h-[44px] inline-flex items-center hover:text-[var(--gold)]">Guides</a>
                <a href="/contact" className="min-h-[44px] inline-flex items-center hover:text-[var(--gold)]">Contact</a>
                <a href="/disclosure" className="min-h-[44px] inline-flex items-center hover:text-[var(--gold)]">Partner Disclosure</a>
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1 space-y-2">
              <h3 className="font-mono uppercase tracking-[0.08em] text-[var(--gold)] font-semibold">
                Direct Desk
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                <a href={sanitizeMailtoHref(recipientEmail)} className="text-[var(--gold)] hover:underline break-all">
                  {recipientEmail}
                </a>
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <p>
              Last updated:{' '}
              <time dateTime={routeMeta.lastUpdated}>{SITE_LAST_UPDATED_HUMAN}</time> · {SITE_OWNER_NAME}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-[var(--text-secondary)]">
              <a href="/privacy" className="min-h-[44px] inline-flex items-center hover:text-[var(--gold)]">
                Privacy Policy
              </a>
              <a href="/terms" className="min-h-[44px] inline-flex items-center hover:text-[var(--gold)]">
                Terms of Service
              </a>
              <a href="/data-deletion" className="min-h-[44px] inline-flex items-center hover:text-[var(--gold)]">
                Data Deletion
              </a>
            </div>
          </div>
        </footer>
      </Container>
    </div>
  );
};
