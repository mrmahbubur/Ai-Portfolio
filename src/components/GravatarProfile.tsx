import React, { useState, useMemo, useEffect } from 'react';
import { BioProfile, Project } from '../types';
import { WebsiteThumbnail } from './WebsiteThumbnail';
import { DownloadCvBar } from './DownloadCvBar';
import { SitePoliciesModal } from './SitePoliciesModal';
import { PWAInstallButton } from './PWAInstallButton';
import { TrustAndStatsStrip } from '../sections/TrustAndStatsStrip';
import { ServicesSection } from '../sections/ServicesAndSkillsSection';
import { WhatsNewLabStrip } from '../sections/WhatsNewLabStrip';
import { CapabilitiesExperienceSection } from '../sections/CapabilitiesExperienceSection';
import { TestimonialsSection, FaqSection } from '../sections/TestimonialsFaqSection';
import { Container } from './Container';
import {
  DEFAULT_SITE_SETTINGS,
  PORTFOLIO_OWNER,
  type LabUpdateEntry,
  type SiteSettingsData,
} from '../data/portfolioConfig';
import {
  GUIDES_CATALOG,
  SITE_COUNTS,
  SITE_LAST_UPDATED_HUMAN,
  SITE_LAST_UPDATED_ISO,
  getPlatformSlug,
} from '../seo/siteCatalog';
import {
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Tv,
  ShoppingBag,
  HeartHandshake,
  BookOpen,
  Globe,
  Mail,
  Calendar,
  Linkedin,
  Github,
  Twitter,
  Send,
  Volume2,
  RefreshCw,
  Sparkles,
  Check,
  Copy,
  Download,
  Smartphone,
  ChevronDown,
  ChevronUp,
  Briefcase,
  X,
  Eye,
  Radio,
  Search,
  Share2,
  ArrowRight,
  Wallet,
} from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db, type AuthSessionUser } from '../lib/firebase';
import {
  INPUT_LIMITS,
  isValidEmailAddress,
  sanitizeEmailInput,
  sanitizeGmailComposeHref,
  sanitizeMailtoHref,
  sanitizeMultilineText,
  sanitizePhoneHref,
  sanitizeSafeHref,
  sanitizeSingleLineText,
} from '../utils/inputSanitization';

interface GravatarProfileProps {
  profile: BioProfile;
  activeExplainKey: string | null;
  pendingNavigationUrl?: string | null;
  onSendInquiry: (name: string, email: string, note: string) => Promise<any> | void;
  onNavigateDirectly?: (url: string) => void;
  isSyncingGravatar?: boolean;
  onSyncGravatar?: () => void;
  lastGravatarSync?: Date | null;
  onAnnounceDownload?: (text: string) => void;
  onSectionClick?: (key: string) => void;
  currentUser?: AuthSessionUser | null;
  onOpenAuthModal?: (tab?: 'signin' | 'signup') => void;
  onOpenSearch?: () => void;
  onOpenLiveVoice?: () => void;
  onAskAboutProject?: (project: Project) => void;
  renderBeforeFooter?: React.ReactNode;
  siteSettings?: SiteSettingsData;
  labUpdates?: LabUpdateEntry[];
  labLoading?: boolean;
}

type ProjectFilterCategory = 'all' | 'web' | 'iptv' | 'commerce' | 'charity';

export const GravatarProfile: React.FC<GravatarProfileProps> = ({
  profile,
  activeExplainKey,
  onSendInquiry,
  onAnnounceDownload,
  onSectionClick,
  onOpenAuthModal,
  onOpenSearch,
  onOpenLiveVoice,
  onAskAboutProject,
  renderBeforeFooter,
  siteSettings,
  labUpdates = [],
  labLoading = false,
}) => {
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryNote, setInquiryNote] = useState('');
  const [inquiryError, setInquiryError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    note?: string;
  }>({});
  const [inquiryStatus, setInquiryStatus] = useState<
    'idle' | 'sending' | 'smtp_success' | 'direct_ready'
  >('idle');
  const [lastDirectUrls, setLastDirectUrls] = useState<{
    gmailUrl: string;
    mailtoUrl: string;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedWalletIndex, setCopiedWalletIndex] = useState<number | null>(null);
  const [isWalletsOpen, setIsWalletsOpen] = useState(false);
  const [showPoliciesModal, setShowPoliciesModal] = useState<boolean>(false);
  const [activePolicyTab, setActivePolicyTab] = useState<string>('terms-of-service');
  const [backendPolicies, setBackendPolicies] = useState<{
    copyrightText?: string;
    effectiveYear?: number;
  } | null>(null);

  const [isAboutExpanded, setIsAboutExpanded] = useState(false);
  const [projectFilter, setProjectFilter] = useState<ProjectFilterCategory>('all');
  const [projectSearchQuery, setProjectSearchQuery] = useState('');
  const [inspectedProject, setInspectedProject] = useState<Project | null>(null);
  const [copiedProjectUrl, setCopiedProjectUrl] = useState(false);

  useEffect(() => {
    fetch('/api/policies/current')
      .then((r) => r.json())
      .then((data) => {
        if (data?.copyrightText) setBackendPolicies(data);
      })
      .catch(() => {});
  }, []);

  const walletTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const inquiryTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const emailCopyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const linkCopyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const projectUrlTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (walletTimerRef.current) clearTimeout(walletTimerRef.current);
      if (inquiryTimerRef.current) clearTimeout(inquiryTimerRef.current);
      if (emailCopyTimerRef.current) clearTimeout(emailCopyTimerRef.current);
      if (linkCopyTimerRef.current) clearTimeout(linkCopyTimerRef.current);
      if (projectUrlTimerRef.current) clearTimeout(projectUrlTimerRef.current);
    };
  }, []);

  const safeCopyText = (text: string) => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).catch(() => {});
        return;
      }
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    } catch {}
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && inspectedProject) {
        setInspectedProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspectedProject]);

  const handleCopyWallet = (address: string, index: number) => {
    safeCopyText(address);
    setCopiedWalletIndex(index);
    if (walletTimerRef.current) clearTimeout(walletTimerRef.current);
    walletTimerRef.current = setTimeout(() => setCopiedWalletIndex(null), 2000);
  };

  const recipientEmail = isValidEmailAddress(profile.socials?.email || '')
    ? sanitizeEmailInput(profile.socials?.email)
    : 'mr216873@gmail.com';

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryError(null);

    const trimmedName = sanitizeSingleLineText(inquiryName, INPUT_LIMITS.NAME_MAX);
    const cleanedEmail = sanitizeEmailInput(inquiryEmail, INPUT_LIMITS.EMAIL_MAX);
    const trimmedMessage = sanitizeMultilineText(inquiryNote, INPUT_LIMITS.MESSAGE_MAX);

    const nextFieldErrors: { name?: string; email?: string; note?: string } = {};
    if (!trimmedName) {
      nextFieldErrors.name = 'Please enter your name before sending an inquiry.';
    }
    if (!isValidEmailAddress(cleanedEmail)) {
      nextFieldErrors.email =
        'Please enter a valid reply-to email address (e.g. alex@company.com).';
    }
    if (!trimmedMessage) {
      nextFieldErrors.note = 'Please enter your inquiry or support request details.';
    }

    setFieldErrors(nextFieldErrors);
    if (Object.keys(nextFieldErrors).length > 0) {
      setInquiryError(Object.values(nextFieldErrors)[0] || null);
      return;
    }

    setInquiryStatus('sending');

    const trimmedSubject = sanitizeSingleLineText(
      `Portfolio Inquiry from ${trimmedName}`,
      INPUT_LIMITS.SUBJECT_MAX
    );

    try {
      const result = await onSendInquiry(trimmedName, cleanedEmail, trimmedMessage);
      if (result && result.success === false) {
        setInquiryStatus('idle');
        setInquiryError(
          result.error || 'Unable to process your inquiry. Please verify your inputs.'
        );
        return;
      }

      try {
        await addDoc(collection(db, 'inquiries'), {
          name: trimmedName,
          email: cleanedEmail,
          subject: trimmedSubject,
          message: trimmedMessage,
          createdAt: new Date().toISOString(),
        });
      } catch (fErr) {
        console.warn('Non-fatal Firestore inquiry notice:', fErr);
      }

      const emailSubject = `Portfolio Inquiry from ${trimmedName}`;
      const emailBody = `Hello M R S,\n\nSender: ${trimmedName}\nEmail: ${cleanedEmail}\nDate: ${new Date().toUTCString()}\n\nMessage:\n${trimmedMessage}\n\n--\nSent via M R S Interactive Portfolio`;
      const gmailUrl = sanitizeGmailComposeHref({
        url: result?.directGmailUrl,
        to: recipientEmail,
        subject: trimmedSubject || emailSubject,
        body: emailBody,
      });
      const mailtoUrl =
        sanitizeSafeHref(result?.mailtoUrl, true) ||
        sanitizeMailtoHref(recipientEmail, trimmedSubject || emailSubject, emailBody);

      setLastDirectUrls({ gmailUrl, mailtoUrl });

      if (result?.smtpDelivered) {
        setInquiryStatus('smtp_success');
        if (inquiryTimerRef.current) clearTimeout(inquiryTimerRef.current);
        inquiryTimerRef.current = setTimeout(() => {
          setInquiryStatus('idle');
        }, 7000);
        setInquiryName('');
        setInquiryEmail('');
        setInquiryNote('');
      } else {
        setInquiryStatus('direct_ready');
      }
    } catch (err) {
      setInquiryStatus('idle');
      setInquiryError(
        err instanceof Error
          ? err.message
          : 'Unable to send your inquiry right now. Please try again.'
      );
    }
  };

  const getDirectComposeUrls = () => {
    const cleanName = sanitizeSingleLineText(inquiryName, INPUT_LIMITS.NAME_MAX) || 'Visitor';
    const cleanMail =
      sanitizeEmailInput(inquiryEmail, INPUT_LIMITS.EMAIL_MAX) || 'visitor@example.com';
    const cleanBodyNote =
      sanitizeMultilineText(inquiryNote, INPUT_LIMITS.MESSAGE_MAX) ||
      'Hello M R S, I would like to get in touch regarding your IT support and web management services.';
    const composeSubject = `Portfolio Inquiry from ${cleanName}`;
    const composeBody = `Hello M R S,\n\nSender: ${cleanName}\nEmail: ${cleanMail}\nDate: ${new Date().toUTCString()}\n\nMessage:\n${cleanBodyNote}\n\n--\nSent via M R S Interactive Portfolio`;
    const gmailUrl = sanitizeGmailComposeHref({
      url: lastDirectUrls?.gmailUrl,
      to: recipientEmail,
      subject: composeSubject,
      body: composeBody,
    });
    const mailtoUrl =
      sanitizeSafeHref(lastDirectUrls?.mailtoUrl, true) ||
      sanitizeMailtoHref(recipientEmail, composeSubject, composeBody);
    return { gmailUrl, mailtoUrl };
  };

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.stopPropagation();
    safeCopyText(recipientEmail);
    setCopiedEmail(true);
    if (emailCopyTimerRef.current) clearTimeout(emailCopyTimerRef.current);
    emailCopyTimerRef.current = setTimeout(() => setCopiedEmail(false), 3000);
  };

  const handleCopyProfileUrl = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url =
      window.location.href || profile.socials?.gravatarUrl || 'https://gravatar.com/mrxshahin';
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${profile.ownerName || 'M R S'} — Executive Portfolio`,
          text: profile.roleTitle,
          url,
        });
        return;
      } catch {
        // Fall back to clipboard
      }
    }
    safeCopyText(url);
    setCopiedLink(true);
    if (linkCopyTimerRef.current) clearTimeout(linkCopyTimerRef.current);
    linkCopyTimerRef.current = setTimeout(() => setCopiedLink(false), 3000);
  };

  const isHighlighted = (key: string) => activeExplainKey === key;
  const gravatarHandle = profile.gravatarUsername || 'mrxshahin';

  const classifyProject = (proj: Project): ProjectFilterCategory => {
    const checkStr =
      `${proj.id} ${proj.category || ''} ${proj.title || ''} ${proj.badge || ''}`.toLowerCase();
    if (
      checkStr.includes('iptv') ||
      checkStr.includes('stream') ||
      checkStr.includes('apk') ||
      /\btv\b/.test(checkStr)
    ) {
      return 'iptv';
    }
    if (
      checkStr.includes('camellia shop') ||
      checkStr.includes('commerce') ||
      (checkStr.includes('shop') && !checkStr.includes('apps store')) ||
      (checkStr.includes('store') && !checkStr.includes('apps store'))
    ) {
      return 'commerce';
    }
    if (
      checkStr.includes('charity') ||
      checkStr.includes('humanitarian') ||
      checkStr.includes('foundation')
    ) {
      return 'charity';
    }
    return 'web';
  };

  const filteredProjects = useMemo(() => {
    const list = profile.projects || [];
    const byCategory =
      projectFilter === 'all' ? list : list.filter((p) => classifyProject(p) === projectFilter);
    const q = projectSearchQuery.trim().toLowerCase();
    if (!q) return byCategory;
    return byCategory.filter((p) => {
      const haystack = `${p.title} ${p.description} ${p.category} ${(p.tags || []).join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [profile.projects, projectFilter, projectSearchQuery]);

  const cleanProjectTitle = (rawTitle: string) => {
    return (
      (rawTitle || '')
        .replace(/^(\s*M\s*R\s*S\s*|M\.R\.S\.\s*|Mrs\.?\s*)[-–—:]?\s*/i, '')
        .replace(/\bM\s*R\s*S\b/gi, '')
        .replace(/\bMrs\b/g, '')
        .trim() || rawTitle
    );
  };

  const cleanSiteBioNarrative = (rawBio: string) => {
    if (!rawBio) return '';
    return rawBio
      .replace(/\s*I hold a comprehensive 360-hour basic computer course certification[^.\n]*\./gi, '')
      .split(/\r?\n/)
      .filter((line) => {
        const lower = line.toLowerCase();
        if (
          /\*\*\s*certified:\s*\*\*/i.test(lower) ||
          /360-hour|360 hrs|course certification|\bielts\b/i.test(lower)
        ) {
          return false;
        }
        if (
          /academic education|bachelor of social science|sylhet government college|tajpur degree college|mongol chondi/i.test(
            lower
          )
        ) {
          return false;
        }
        return true;
      })
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  };

  const portalUrl = (() => {
    const adminProj = (profile.projects || []).find((p) =>
      /cloud|admin/i.test(`${p.id} ${p.title}`)
    );
    return (
      sanitizeSafeHref(adminProj?.link) ||
      sanitizeSafeHref(profile.socials.contactForm) ||
      'https://mrmahbubur.github.io/Admin/'
    );
  })();
  const portalHost = (() => {
    try {
      return new URL(portalUrl).hostname.replace(/^www\./, '');
    } catch {
      return 'mrmahbubur.github.io';
    }
  })();

  const verifiedProfiles = useMemo(() => {
    const items = [
      {
        label: 'Executive Profile Hub',
        sublabel: `@${gravatarHandle}`,
        url: sanitizeSafeHref(profile.socials.gravatarUrl) || 'https://gravatar.com/mrxshahin',
        icon: <ShieldCheck className="w-5 h-5 text-[var(--gold)] shrink-0" />,
      },
      {
        label: 'WordPress',
        sublabel: 'mrxshahin.wordpress.com',
        url: sanitizeSafeHref(profile.socials.wordpressUrl) || 'https://mrxshahin.wordpress.com',
        icon: <BookOpen className="w-5 h-5 text-[var(--gold)] shrink-0" />,
      },
      {
        label: 'LinkedIn',
        sublabel: '/in/mrmahbubur',
        url:
          sanitizeSafeHref(profile.socials.linkedinUrl) ||
          'https://www.linkedin.com/in/mrmahbubur',
        icon: <Linkedin className="w-5 h-5 text-[var(--gold)] shrink-0" />,
      },
      {
        label: 'GitHub',
        sublabel: '@mrmahbubur',
        url: sanitizeSafeHref(profile.socials.githubUrl) || 'https://github.com/mrmahbubur',
        icon: <Github className="w-5 h-5 text-[var(--gold)] shrink-0" />,
      },
      {
        label: 'X (Twitter)',
        sublabel: '@Mrshahinx',
        url: sanitizeSafeHref(profile.socials.xUrl) || 'https://x.com/Mrshahinx',
        icon: <Twitter className="w-5 h-5 text-[var(--gold)] shrink-0" />,
      },
      {
        label: 'Bluesky',
        sublabel: 'mrxshahin.bsky.social',
        url:
          sanitizeSafeHref(profile.socials.blueskyUrl) ||
          'https://bsky.app/profile/mrxshahin.bsky.social',
        icon: <Globe className="w-5 h-5 text-[var(--gold)] shrink-0" />,
      },
      {
        label: 'Calendly',
        sublabel: 'Schedule Meeting',
        url: sanitizeSafeHref(profile.socials.calendlyUrl) || 'https://calendly.com/mrxshahin',
        icon: <Calendar className="w-5 h-5 text-[var(--gold)] shrink-0" />,
      },
      {
        label: 'Cloud Admin Portal',
        sublabel: portalHost,
        url: portalUrl,
        icon: <Globe className="w-5 h-5 text-[var(--gold)] shrink-0" />,
      },
    ];

    const hasGoodreads =
      profile.socials.goodreadsUrl ||
      (profile.verifiedAccounts || []).some((acc) =>
        /goodreads/i.test(acc.name || acc.shortname || '')
      );
    if (hasGoodreads) {
      const goodreadsAcc = (profile.verifiedAccounts || []).find((acc) =>
        /goodreads/i.test(acc.name || acc.shortname || '')
      );
      items.push({
        label: 'Goodreads',
        sublabel: 'Reading List',
        url:
          sanitizeSafeHref(profile.socials.goodreadsUrl || goodreadsAcc?.url) ||
          'https://www.goodreads.com/mrxshahin',
        icon: <BookOpen className="w-5 h-5 text-[var(--gold)] shrink-0" />,
      });
    }

    return items;
  }, [gravatarHandle, profile.socials, profile.verifiedAccounts, portalHost, portalUrl]);

  return (
    <div className="w-full selection:bg-[var(--gold)]/25">
      {/* 3. Hero (#profile-header, --bg, max 820px min-h desktop) */}
      <header
        id="profile-header"
        data-explain="header"
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a, button, input, textarea')) {
            onSectionClick?.('header');
          }
        }}
        className={`w-full lg:min-h-[min(calc(100svh-72px),820px)] flex flex-col justify-center bg-[var(--bg)] border-b border-[var(--line)] cursor-pointer scroll-mt-16 lg:scroll-mt-[72px] transition-colors ${
          isHighlighted('header') ? 'ring-1 ring-inset ring-[var(--gold)]' : ''
        }`}
      >
        <Container className="py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Columns 1-7: Availability pill, Fraunces H1, role, value statement, 2 actions + 4 chips */}
            <div className="lg:col-span-7 min-w-0 space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--line)] text-xs font-medium text-[var(--ink-2)]">
                <span className="inline-flex items-center gap-1.5 text-[var(--gold-text)] font-semibold">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Available · Verified portfolio</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{profile.location || 'Global / Remote'}</span>
              </div>

              <div className="space-y-3">
                <h1 className="font-heading font-semibold text-[var(--ink)]">
                  {profile.ownerName || 'M R S'}
                </h1>
                <p className="text-base sm:text-lg font-medium text-[var(--gold-text)] leading-relaxed max-w-2xl">
                  {(profile.roleTitle || '').replace(/\s*\|\s*/g, ' · ')}
                </p>
              </div>

              <p className="text-base text-[var(--ink-2)] leading-[1.65] max-w-[55ch]">
                Practical remote IT support, structured documentation, Microsoft 365
                administration, and multi-platform web operations across global time zones.
              </p>

              {/* Primary Button Group: Row desktop, stacked full-width mobile */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-4 pt-1">
                <a
                  href={
                    sanitizeSafeHref(profile.socials?.calendlyUrl) ||
                    'https://calendly.com/mrxshahin'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  data-allow-navigation="true"
                  className="w-full sm:w-auto h-12 px-6 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--on-gold)] text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 shadow-sm"
                >
                  <Calendar className="w-5 h-5 shrink-0" />
                  <span>Book a Call</span>
                </a>

                <a
                  href="#cv-download-bar"
                  className="w-full sm:w-auto h-12 px-6 rounded-[12px] bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-[var(--line)] hover:border-[var(--gold)] text-[var(--ink)] hover:text-[var(--gold-text)] text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Download className="w-5 h-5 text-[var(--gold)] shrink-0" />
                  <span>Download CV</span>
                </a>
              </div>

              {/* 4 Utility Ghost Chips */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--ink-2)] pt-1">
                <a
                  href="/contact"
                  className="min-h-[44px] px-2 inline-flex items-center gap-2 font-medium text-[var(--ink-2)] hover:text-[var(--gold-text)] whitespace-nowrap"
                >
                  <Mail className="w-4 h-4 text-[var(--gold)] shrink-0" />
                  <span>Start a Project</span>
                </a>

                {onOpenLiveVoice && (
                  <button
                    type="button"
                    onClick={onOpenLiveVoice}
                    className="min-h-[44px] px-2 inline-flex items-center gap-2 font-semibold text-[var(--gold-text)] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    <Radio className="w-4 h-4 shrink-0" />
                    <span>Live Voice AI</span>
                  </button>
                )}

                {onOpenSearch && (
                  <button
                    type="button"
                    onClick={onOpenSearch}
                    title="Search across Projects, Services and Guides (Ctrl+K)"
                    className="min-h-[44px] px-2 inline-flex items-center gap-2 font-medium text-[var(--ink-2)] hover:text-[var(--gold-text)] cursor-pointer whitespace-nowrap"
                  >
                    <Search className="w-4 h-4 text-[var(--gold)] shrink-0" />
                    <span>Search Site</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCopyProfileUrl}
                  className="min-h-[44px] px-2 inline-flex items-center gap-2 font-medium text-[var(--ink-2)] hover:text-[var(--gold-text)] cursor-pointer whitespace-nowrap"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-[var(--success)] shrink-0" />
                      <span className="text-[var(--success)]">Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-[var(--gold)] shrink-0" />
                      <span>Share Portfolio</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Columns 8-12: MRS Cloud Navy & Gold Brand Card */}
            <div className="lg:col-span-5 min-w-0 flex justify-center">
              <div className="w-full max-w-[320px] lg:max-w-[380px] mx-auto rounded-2xl bg-[var(--surface)] border-2 border-[#D4AF5A] shadow-[var(--shadow-card)] overflow-hidden flex flex-col">
                <div className="relative aspect-[4/5] w-full bg-[#0B1530] flex flex-col items-center justify-center p-8 text-center overflow-hidden">
                  {/* Subtle Executive Grid Texture */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(212,175,90,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,175,90,0.22) 1px, transparent 1px)',
                      backgroundSize: '32px 32px',
                    }}
                  />

                  <div className="relative z-10 flex flex-col items-center gap-5">
                    {/* Geometric Navy & Gold Crest Emblem */}
                    <div className="w-28 h-28 rounded-full border-2 border-[#D4AF5A] bg-[#070D1F] flex items-center justify-center shadow-lg">
                      <svg
                        viewBox="0 0 80 80"
                        className="w-16 h-16 text-[#D4AF5A]"
                        aria-hidden="true"
                      >
                        <rect
                          x="12"
                          y="12"
                          width="56"
                          height="56"
                          rx="14"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        />
                        <path
                          d="M24 50V30l16 14 16-14v20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>

                    <div className="space-y-1.5">
                      <p className="font-heading text-2xl font-semibold tracking-wide text-[#F4F1E8]">
                        MRS Cloud
                      </p>
                      <p className="text-xs font-mono text-[#D4AF5A]">
                        @{gravatarHandle} · Global Remote Ops
                      </p>
                    </div>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-xs font-mono z-10">
                    <span className="px-2.5 py-1 rounded-full bg-[#070D1F]/85 border border-[#25314F] text-[#F4F1E8]">
                      Live Gravatar Sync
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#D4AF5A] text-[#0B1530] flex items-center gap-1 font-semibold">
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>Verified</span>
                    </span>
                  </div>
                </div>

                {/* Slim Card Footer with Audio Intro */}
                <div className="p-5 bg-[var(--surface)] space-y-3 border-t border-[var(--line)]">
                  <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                    Click any card or section to hear{' '}
                    <strong className="text-[var(--ink)]">{profile.personaName || 'Camellia'}</strong>{' '}
                    narrate details in your language.
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSectionClick?.('header');
                    }}
                    className="w-full h-12 px-4 rounded-[12px] bg-[var(--surface-2)] hover:bg-[var(--gold)] border border-[var(--line)] hover:border-[var(--gold)] text-[var(--gold-text)] hover:text-[var(--on-gold)] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-5 h-5 shrink-0" />
                    <span>Play Executive Audio Intro</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </header>

      {/* 4. Proof Bar (#trust-strip, --surface-2) */}
      <TrustAndStatsStrip settings={siteSettings || DEFAULT_SITE_SETTINGS} />

      {/* 5. Services (#services-capabilities, --bg) */}
      <ServicesSection onSectionClick={onSectionClick} />

      {/* 6. Selected Work (#links, --surface-2) */}
      <section
        id="links"
        data-explain="links"
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a, button, input, textarea')) {
            onSectionClick?.('links');
          }
        }}
        className={`reveal-section section-band w-full bg-[var(--surface-2)] border-b border-[var(--line)] cursor-pointer scroll-mt-16 lg:scroll-mt-[72px] transition-colors ${
          isHighlighted('links') ? 'ring-1 ring-inset ring-[var(--gold)]' : ''
        }`}
      >
        <Container>
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-4">
            <div className="flex justify-center">
              <span className="eyebrow">Selected work · Live systems</span>
            </div>
            <h2 className="font-heading font-semibold text-[var(--ink)]">
              Featured Platforms &amp; Live Ventures
            </h2>
            <p className="text-base text-[var(--ink-2)] leading-[1.65] max-w-[65ch] mx-auto">
              Interactive case overviews, platform guides, and live production websites.
            </p>
          </div>

          {/* Scrollable Filter Tabs + Full-Width Search Input Stacked Cleanly */}
          <div className="flex flex-col gap-4 mb-10 no-speak">
            <div
              className="flex items-center gap-1 p-1 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] overflow-x-auto no-scrollbar max-w-full self-start"
              role="tablist"
              aria-label="Filter projects by category"
            >
              {(
                [
                  { id: 'all', label: `All (${(profile.projects || []).length})` },
                  { id: 'web', label: 'Web & Apps' },
                  { id: 'iptv', label: 'IPTV & Media' },
                  { id: 'commerce', label: 'E-Commerce' },
                  { id: 'charity', label: 'Humanitarian' },
                ] as { id: ProjectFilterCategory; label: string }[]
              ).map((tab) => {
                const active = projectFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={(e) => {
                      e.stopPropagation();
                      setProjectFilter(tab.id);
                    }}
                    className={`min-h-[44px] h-12 px-4 rounded-[12px] text-sm font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--gold)] text-[var(--on-gold)] font-semibold'
                        : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full">
              <Search className="w-5 h-5 text-[var(--ink-2)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={projectSearchQuery}
                onChange={(e) => setProjectSearchQuery(e.target.value)}
                placeholder="Search platforms by name, category, or stack..."
                aria-label="Search platforms by keyword"
                className="w-full h-12 pl-12 pr-4 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] focus:border-[var(--gold)] focus:outline-none text-base text-[var(--ink)] placeholder:text-[var(--ink-2)] shadow-[var(--shadow-card)]"
              />
            </div>
          </div>

          {filteredProjects.length === 0 && (
            <div className="p-8 rounded-2xl bg-[var(--surface)] border border-[var(--line)] text-center space-y-4 mb-8 no-speak">
              <p className="text-base font-medium text-[var(--ink)]">
                No platforms match &ldquo;{projectSearchQuery}&rdquo; under the selected category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setProjectFilter('all');
                  setProjectSearchQuery('');
                }}
                className="h-12 px-6 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--on-gold)] text-sm font-semibold cursor-pointer"
              >
                Reset Platform Filters
              </button>
            </div>
          )}

          {/* 1 col phone (<640), 2 tablet, 3 desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredProjects.map((proj, idx) => {
              const isProjActive =
                isHighlighted(proj.id) || isHighlighted(proj.id.replace('proj-', ''));
              const cleanTitle = cleanProjectTitle(proj.title);
              const checkStr = `${proj.id} ${proj.category || ''} ${cleanTitle}`.toLowerCase();
              const projectUrl = sanitizeSafeHref(proj.link) || 'https://gravatar.com/mrxshahin';
              const domain = (() => {
                try {
                  return new URL(projectUrl).hostname.replace(/^www\./, '');
                } catch {
                  return 'live-platform';
                }
              })();
              const tags = Array.isArray(proj.tags) ? proj.tags : [];
              const visibleTags = tags.slice(0, 3);
              const overflowTagCount = Math.max(0, tags.length - 3);

              const projectIcon = (() => {
                if (checkStr.includes('apk') || checkStr.includes('download')) {
                  return <Download className="w-4 h-4" />;
                }
                if (checkStr.includes('app') || checkStr.includes('mobile')) {
                  return <Smartphone className="w-4 h-4" />;
                }
                if (
                  checkStr.includes('iptv') ||
                  checkStr.includes('stream') ||
                  checkStr.includes('tv')
                ) {
                  return <Tv className="w-4 h-4" />;
                }
                if (
                  checkStr.includes('store') ||
                  checkStr.includes('commerce') ||
                  checkStr.includes('shop')
                ) {
                  return <ShoppingBag className="w-4 h-4" />;
                }
                if (
                  checkStr.includes('charity') ||
                  checkStr.includes('humanitarian') ||
                  checkStr.includes('foundation')
                ) {
                  return <HeartHandshake className="w-4 h-4" />;
                }
                if (
                  checkStr.includes('blog') ||
                  checkStr.includes('guide') ||
                  checkStr.includes('article')
                ) {
                  return <BookOpen className="w-4 h-4" />;
                }
                if (
                  checkStr.includes('ai') ||
                  checkStr.includes('assistant') ||
                  checkStr.includes('bot')
                ) {
                  return <Sparkles className="w-4 h-4" />;
                }
                return <Globe className="w-4 h-4" />;
              })();

              return (
                <article
                  key={`${proj.id || 'proj'}-${idx}`}
                  data-explain={proj.id}
                  onClick={() => onSectionClick?.(proj.id)}
                  className={`link-card p-6 flex flex-col gap-4 cursor-pointer min-w-0 transition-all duration-150 ${
                    isProjActive ? 'ring-1 ring-[var(--gold)] border-[var(--gold)]' : ''
                  }`}
                >
                  {/* 1. Image (16:9 fixed) */}
                  <WebsiteThumbnail
                    url={projectUrl}
                    title={cleanTitle}
                    badge={proj.badge || proj.category}
                    customImage={proj.customThumbnail}
                    isUnavailable={
                      proj.badge === 'UNAVAILABLE' || proj.badge === 'IN DEVELOPMENT'
                    }
                    className="rounded-xl overflow-hidden border border-[var(--line)]"
                  />

                  {/* 2. Category Pill + Domain Label */}
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="px-2.5 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-[var(--gold-text)] text-xs font-semibold truncate">
                      {proj.badge || proj.category || 'Platform'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--ink-2)] truncate min-w-0">
                      <span className="text-[var(--gold)] shrink-0">{projectIcon}</span>
                      <span className="truncate">{domain}</span>
                    </span>
                  </div>

                  {/* 3. Wrapping Title & 4. 3-line Summary */}
                  <div className="space-y-2.5 min-w-0">
                    <h3 className="font-heading font-semibold text-[var(--ink)] leading-[1.3]">
                      <a
                        href={`/platforms/${getPlatformSlug(proj)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="hover:text-[var(--gold-text)] transition-colors"
                      >
                        {cleanTitle}
                      </a>
                    </h3>
                    <p className="text-base text-[var(--ink-2)] leading-[1.65] line-clamp-3">
                      {proj.description}
                    </p>
                  </div>

                  {/* 5. Up to 3 Tags + +N overflow */}
                  {visibleTags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {visibleTags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--ink-2)]"
                        >
                          {tag}
                        </span>
                      ))}
                      {overflowTagCount > 0 && (
                        <span className="px-2.5 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs font-mono text-[var(--gold-text)]">
                          +{overflowTagCount}
                        </span>
                      )}
                    </div>
                  )}

                  {/* 6. Pinned Footer: Full-width Open + Preview Icon + Narrate Icon */}
                  <div className="mt-auto pt-4 border-t border-[var(--line)] flex items-center gap-2">
                    <a
                      href={projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-allow-navigation="true"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSectionClick?.(proj.id);
                      }}
                      className="flex-1 h-12 px-4 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--on-gold)] text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-4 h-4 shrink-0" />
                    </a>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInspectedProject(proj);
                        onSectionClick?.(proj.id);
                      }}
                      title={`Preview ${cleanTitle}`}
                      aria-label={`Preview ${cleanTitle}`}
                      className="min-w-[44px] min-h-[44px] h-12 w-12 rounded-[12px] bg-[var(--surface-2)] hover:border-[var(--gold)] border border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)] inline-flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Eye className="w-4 h-4 text-[var(--gold)]" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSectionClick?.(proj.id);
                      }}
                      title={`Narrate ${cleanTitle}`}
                      aria-label={`Narrate ${cleanTitle}`}
                      className="min-w-[44px] min-h-[44px] h-12 w-12 rounded-[12px] bg-[var(--surface-2)] hover:border-[var(--gold)] border border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--gold-text)] inline-flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-4 h-4 text-[var(--gold)]" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 7. Lab: What's New (--bg) */}
      <WhatsNewLabStrip updates={labUpdates} loading={labLoading} />

      {/* 8. About (#bio, --surface-2) */}
      <section
        id="bio"
        data-explain="bio"
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a, button, input, textarea')) {
            onSectionClick?.('bio');
          }
        }}
        className={`reveal-section section-band w-full bg-[var(--surface-2)] border-b border-[var(--line)] cursor-pointer scroll-mt-16 lg:scroll-mt-[72px] transition-colors ${
          isHighlighted('bio') ? 'ring-1 ring-inset ring-[var(--gold)]' : ''
        }`}
      >
        <Container className="space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Portrait Column (Mobile Second, Desktop Columns 1-5 with offset gold frame) */}
            <div className="order-2 lg:order-1 lg:col-span-5 min-w-0">
              <div className="relative max-w-[320px] lg:max-w-none mx-auto">
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border-2 border-[var(--gold)] pointer-events-none"
                />
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)]">
                  <img
                    src="/mrs_profile_avatar.webp"
                    alt={`${PORTFOLIO_OWNER.brandName} executive portrait`}
                    width={480}
                    height={600}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Text Column (Mobile First, Desktop Columns 7-12) */}
            <div className="order-1 lg:order-2 lg:col-start-7 lg:col-span-6 min-w-0 space-y-6 text-[var(--ink)] leading-[1.65]">
              <div className="space-y-4">
                <span className="eyebrow">Executive profile</span>
                <h2 className="font-heading font-semibold text-[var(--ink)]">
                  About {PORTFOLIO_OWNER.brandName}
                </h2>
                <div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSectionClick?.('bio');
                    }}
                    className="min-h-[44px] px-5 rounded-[12px] bg-[var(--surface)] hover:border-[var(--gold)] border border-[var(--line)] text-sm font-semibold text-[var(--gold-text)] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-5 h-5 shrink-0" />
                    <span>Narrate Biography</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {profile.gravatarBio ? (
                  (() => {
                    const renderInlineMarkdown = (raw: string) => {
                      const parts = raw.split(/(\*\*[^*]+\*\*)/g);
                      return parts.map((part, i) => {
                        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
                          return (
                            <strong key={i} className="text-[var(--ink)] font-semibold">
                              {part.slice(2, -2)}
                            </strong>
                          );
                        }
                        return <React.Fragment key={i}>{part.replace(/\*/g, '')}</React.Fragment>;
                      });
                    };

                    const allBlocks = cleanSiteBioNarrative(profile.gravatarBio)
                      .split(/\r?\n\r?\n/)
                      .map((b) => b.trim())
                      .filter(Boolean);
                    const visibleBlocks = isAboutExpanded ? allBlocks : allBlocks.slice(0, 4);

                    return (
                      <>
                        {visibleBlocks.map((block, idx) => {
                          const trimmed = block.trim();
                          if (!trimmed) return null;

                          if (/^#{1,4}\s+/.test(trimmed) && !trimmed.includes('\n')) {
                            const headingText = trimmed
                              .replace(/^#{1,4}\s+/, '')
                              .replace(/\*\*/g, '')
                              .trim();
                            return (
                              <h3
                                key={idx}
                                className="font-heading font-semibold text-[var(--gold-text)] pt-2"
                              >
                                {headingText}
                              </h3>
                            );
                          }

                          if (
                            (trimmed.startsWith('**') && trimmed.endsWith('**')) ||
                            (trimmed.endsWith(':') && !trimmed.includes('\n'))
                          ) {
                            const headingText = trimmed.replace(/\*\*/g, '').trim();
                            return (
                              <h3
                                key={idx}
                                className="font-heading font-semibold text-[var(--gold-text)] pt-2"
                              >
                                {headingText}
                              </h3>
                            );
                          }

                          if (
                            trimmed.startsWith('*') &&
                            trimmed.endsWith('*') &&
                            !trimmed.startsWith('**') &&
                            !trimmed.includes('\n')
                          ) {
                            const italicText = trimmed.replace(/^\*|\*$/g, '').trim();
                            return (
                              <p
                                key={idx}
                                className="text-base font-heading italic text-[var(--gold-text)] font-medium"
                              >
                                {italicText}
                              </p>
                            );
                          }

                          const lines = trimmed.split(/\r?\n/);
                          const hasListItems = lines.some((l) => {
                            const t = l.trim();
                            return (
                              t.startsWith('- ') ||
                              t.startsWith('* ') ||
                              /^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(t)
                            );
                          });

                          if (hasListItems && lines.length > 1) {
                            const introLines: string[] = [];
                            const listItems: string[] = [];

                            lines.forEach((line, lineIdx) => {
                              const lTrim = line.trim();
                              if (lTrim.startsWith('- ') || lTrim.startsWith('* ')) {
                                listItems.push(lTrim.replace(/^[-*]\s+/, ''));
                              } else if (
                                /^#{1,4}\s+/.test(lTrim) ||
                                (lineIdx === 0 &&
                                  /^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\s*\*\*/u.test(lTrim))
                              ) {
                                introLines.push(lTrim.replace(/^#{1,4}\s+/, ''));
                              } else if (/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(lTrim)) {
                                listItems.push(lTrim);
                              } else if (lTrim) {
                                introLines.push(lTrim);
                              }
                            });

                            return (
                              <div key={idx} className="space-y-3 max-w-[65ch]">
                                {introLines.length > 0 && (
                                  <h3 className="font-heading font-semibold text-[var(--gold-text)] pt-1">
                                    {renderInlineMarkdown(introLines.join(' '))}
                                  </h3>
                                )}
                                {listItems.length > 0 && (
                                  <ul className="space-y-2">
                                    {listItems.map((item, itemIdx) => {
                                      const boldMatch = item.match(/^\*\*([^*]+)\*\*(.*)/);
                                      if (boldMatch) {
                                        return (
                                          <li
                                            key={itemIdx}
                                            className="text-base text-[var(--ink-2)] leading-[1.65] flex items-start gap-2.5"
                                          >
                                            <span
                                              className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] mt-2.5 shrink-0"
                                              aria-hidden="true"
                                            />
                                            <span>
                                              <strong className="text-[var(--ink)] font-semibold">
                                                {boldMatch[1]}
                                              </strong>
                                              {renderInlineMarkdown(boldMatch[2])}
                                            </span>
                                          </li>
                                        );
                                      }
                                      return (
                                        <li
                                          key={itemIdx}
                                          className="text-base text-[var(--ink-2)] leading-[1.65] flex items-start gap-2.5"
                                        >
                                          <span
                                            className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] mt-2.5 shrink-0"
                                            aria-hidden="true"
                                          />
                                          <span>{renderInlineMarkdown(item)}</span>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}
                              </div>
                            );
                          }

                          return (
                            <p
                              key={idx}
                              className="text-base text-[var(--ink-2)] leading-[1.65] max-w-[65ch]"
                            >
                              {renderInlineMarkdown(trimmed)}
                            </p>
                          );
                        })}

                        {allBlocks.length > 4 && (
                          <div className="pt-2">
                            <button
                              type="button"
                              id="toggle-about-details-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsAboutExpanded(!isAboutExpanded);
                              }}
                              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-[12px] bg-[var(--surface)] hover:border-[var(--gold)] border border-[var(--line)] text-[var(--gold-text)] text-sm font-semibold cursor-pointer whitespace-nowrap"
                            >
                              <span>
                                {isAboutExpanded
                                  ? 'Show concise summary'
                                  : 'Read full executive narrative'}
                              </span>
                              {isAboutExpanded ? (
                                <ChevronUp className="w-4 h-4 shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 shrink-0" />
                              )}
                            </button>
                          </div>
                        )}
                      </>
                    );
                  })()
                ) : (
                  <p className="text-base text-[var(--ink-2)] leading-[1.65] max-w-[65ch]">
                    {profile.aboutDetails}
                  </p>
                )}
              </div>

              {/* 3 Fact Tiles (1 col phone, 3 cols sm+) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch pt-2">
                <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] flex flex-col justify-between gap-1.5 min-w-0">
                  <span className="text-xs font-semibold text-[var(--gold-text)]">Time zone</span>
                  <p className="text-sm font-semibold text-[var(--ink)] leading-snug">
                    {PORTFOLIO_OWNER.timezone}
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] flex flex-col justify-between gap-1.5 min-w-0">
                  <span className="text-xs font-semibold text-[var(--gold-text)]">Languages</span>
                  <p className="text-sm font-semibold text-[var(--ink)] leading-snug">
                    {profile.languages && profile.languages.length > 0
                      ? profile.languages.map((l) => l.name).join(', ')
                      : PORTFOLIO_OWNER.languagesSummary}
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] flex flex-col justify-between gap-1.5 min-w-0">
                  <span className="text-xs font-semibold text-[var(--gold-text)]">
                    Availability
                  </span>
                  <p className="text-sm font-semibold text-[var(--ink)] leading-snug">
                    Remote Global · &lt; 2h Reply
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Remote Services and Solutions Summary Card + CV Strip */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] divide-y divide-[var(--line)] overflow-hidden">
            {profile.whatICanHelpWith && profile.whatICanHelpWith.length > 0 && (
              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-lg font-heading font-semibold text-[var(--ink)]">
                    <Briefcase className="w-5 h-5 text-[var(--gold)] shrink-0" />
                    <span>Remote Services and Solutions</span>
                  </div>
                  <a
                    href="/services"
                    onClick={(e) => e.stopPropagation()}
                    className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--gold-text)] hover:underline whitespace-nowrap"
                  >
                    <span>Full scope</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </a>
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {profile.whatICanHelpWith.map((service, idx) => (
                    <li
                      key={idx}
                      className="text-base text-[var(--ink-2)] leading-[1.6] flex items-start gap-2.5"
                    >
                      <span className="font-mono text-sm text-[var(--gold-text)] font-semibold tabular-nums shrink-0 pt-0.5">
                        0{idx + 1}.
                      </span>
                      <span className="min-w-0">{service}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="p-6 sm:p-8 bg-[var(--surface-2)]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-base font-semibold text-[var(--ink)]">
                  Full Executive Resume (PDF)
                </p>
                <p className="text-sm text-[var(--ink-2)] mt-0.5">
                  Verified certificates and academic background inside downloadable CV
                </p>
              </div>
              <a
                href="#cv-download-bar"
                className="w-full sm:w-auto h-12 px-6 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--on-gold)] text-sm font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0"
              >
                Open CV
              </a>
            </div>
          </div>
        </Container>
      </section>

      {/* 9. Capabilities & Experience (#interests, --bg) */}
      <CapabilitiesExperienceSection
        profile={profile}
        isHighlighted={isHighlighted('interests')}
        onSectionClick={onSectionClick}
      />

      {/* 10. Testimonials (#testimonials, --surface-2) */}
      <TestimonialsSection />

      {/* 11. CV Download (#cv-download-bar, --bg) */}
      <DownloadCvBar
        profile={profile}
        settings={siteSettings}
        onAnnounceDownload={onAnnounceDownload}
        onOpenAuthModal={onOpenAuthModal}
      />

      {/* 12. FAQ (#faq, --surface-2) */}
      <FaqSection />

      {/* 13. Guides (#guides, --bg) */}
      <section
        id="guides"
        aria-labelledby="home-guides-strip-heading"
        className="reveal-section section-band w-full bg-[var(--bg)] border-b border-[var(--line)] scroll-mt-16 lg:scroll-mt-[72px]"
      >
        <Container>
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
            <div className="flex justify-center">
              <span className="eyebrow">Knowledge base · {SITE_COUNTS.guides} guides</span>
            </div>
            <h2
              id="home-guides-strip-heading"
              className="font-heading font-semibold text-[var(--ink)]"
            >
              Technical Guides and Resources
            </h2>
            <p className="text-base text-[var(--ink-2)] leading-[1.65] max-w-[65ch] mx-auto">
              Structured troubleshooting checklists, Microsoft 365 workflows, and our reusable guide template.
            </p>
            <div>
              <a
                href="/guides"
                className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-[var(--gold-text)] hover:underline whitespace-nowrap min-h-[44px] px-2"
              >
                <span>Explore all {SITE_COUNTS.guides} guides</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {GUIDES_CATALOG.map((guide) => (
              <article key={guide.slug} className="link-card p-6 flex flex-col gap-4 min-w-0">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--gold-text)]">
                    {guide.isTemplate ? 'Reusable Template' : 'Practical Guide'}
                  </span>
                  <time
                    dateTime={guide.updatedDate}
                    className="font-mono text-[13px] text-[var(--ink-2)] whitespace-nowrap shrink-0 tabular-nums"
                  >
                    {guide.updatedDate}
                  </time>
                </div>
                <div className="space-y-3 min-w-0">
                  <h3 className="font-heading font-semibold text-[var(--ink)] leading-[1.3]">
                    <a
                      href={`/guides/${guide.slug}`}
                      className="hover:text-[var(--gold-text)] transition-colors"
                    >
                      {guide.title}
                    </a>
                  </h3>
                  <p className="text-base text-[var(--ink-2)] leading-[1.65] line-clamp-3">
                    {guide.directAnswer}
                  </p>
                </div>
                <div className="mt-auto pt-4 border-t border-[var(--line)]">
                  <a
                    href={`/guides/${guide.slug}`}
                    className="min-h-[44px] text-sm font-semibold text-[var(--gold-text)] hover:underline inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Open Guide</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* 14. Contact & Booking (#contact, --surface-2) */}
      <section
        id="contact"
        data-explain="contact"
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a, button, input, textarea, form')) {
            onSectionClick?.('contact');
          }
        }}
        className={`reveal-section section-band w-full bg-[var(--surface-2)] border-b border-[var(--line)] cursor-pointer scroll-mt-16 lg:scroll-mt-[72px] transition-colors ${
          isHighlighted('contact') ? 'ring-1 ring-inset ring-[var(--gold)]' : ''
        }`}
      >
        <Container>
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
            <div className="flex justify-center">
              <span className="eyebrow">Direct desk</span>
            </div>
            <h2 className="font-heading font-semibold text-[var(--ink)]">
              Direct Contact and Consultation
            </h2>
            <p className="text-sm font-mono text-[var(--ink-2)]">Recipient: {recipientEmail}</p>
          </div>

          {/* Mobile order: Booking -> Details -> Form. Desktop 12-col: Left (Details top, Booking bottom), Right (Form) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Booking Card */}
            <div className="order-1 lg:order-none lg:col-start-1 lg:col-span-5 lg:row-start-2 p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-[var(--gold-text)] block">
                  Live calendar scheduling
                </span>
                <p className="text-base font-semibold text-[var(--ink)] mt-1">
                  Book a 1-on-1 IT Consultation
                </p>
              </div>
              <a
                href={
                  sanitizeSafeHref(profile.socials.calendlyUrl) ||
                  'https://calendly.com/mrxshahin'
                }
                target="_blank"
                rel="noopener noreferrer"
                data-allow-navigation="true"
                className="w-full sm:w-auto h-12 px-6 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--on-gold)] text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <Calendar className="w-5 h-5 shrink-0" />
                <span>Calendly</span>
              </a>
            </div>

            {/* Contact Details Card */}
            <div className="order-2 lg:order-none lg:col-start-1 lg:col-span-5 lg:row-start-1 p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] space-y-5 min-w-0">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-[var(--gold-text)] block mb-2">
                  Verified target recipient
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <a
                    href={sanitizeMailtoHref(recipientEmail)}
                    className="font-mono text-sm sm:text-base text-[var(--gold-text)] hover:underline inline-flex items-center gap-2 break-all font-semibold min-w-0"
                  >
                    <Mail className="w-5 h-5 text-[var(--gold)] shrink-0" />
                    <span className="break-all">{recipientEmail}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    title="Copy Email Address"
                    className="min-h-[44px] px-3.5 rounded-[12px] bg-[var(--surface-2)] hover:border-[var(--gold)] border border-[var(--line)] text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-4 h-4 text-[var(--success)] shrink-0" />
                        <span className="text-[var(--success)]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 shrink-0" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--line)] space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3 text-[var(--ink)]">
                  <span className="text-[var(--ink-2)]">Direct phone:</span>
                  <a
                    href={`tel:${sanitizePhoneHref(profile.socials?.phone)}`}
                    className="font-mono hover:text-[var(--gold-text)] tabular-nums"
                  >
                    {profile.socials?.phone || '+8809611056361'}
                  </a>
                </div>
                <div className="flex items-center justify-between gap-3 text-[var(--ink)]">
                  <span className="text-[var(--ink-2)]">Operating base:</span>
                  <span className="text-right font-medium">
                    {PORTFOLIO_OWNER.location} ({PORTFOLIO_OWNER.timezone})
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--line)] space-y-3">
                <span className="text-xs font-semibold text-[var(--ink-2)] block">
                  Direct compose
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={getDirectComposeUrls().gmailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-allow-navigation="true"
                    className="h-12 px-4 rounded-[12px] bg-[var(--surface-2)] hover:border-[var(--gold)] border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:text-[var(--gold-text)] inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <Mail className="w-4 h-4 text-[var(--gold)] shrink-0" />
                    <span>Open Gmail Web</span>
                  </a>

                  <a
                    href={getDirectComposeUrls().mailtoUrl}
                    data-allow-navigation="true"
                    className="h-12 px-4 rounded-[12px] bg-[var(--surface-2)] hover:border-[var(--gold)] border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:text-[var(--gold-text)] inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <ExternalLink className="w-4 h-4 text-[var(--gold)] shrink-0" />
                    <span>Default Mail App</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Direct Message Form */}
            <form
              noValidate
              onSubmit={handleFormSubmit}
              className="order-3 lg:order-none lg:col-start-6 lg:col-span-7 lg:row-start-1 lg:row-span-2 space-y-4 p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] min-w-0"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="home-contact-name"
                  className="block text-sm font-medium text-[var(--ink)]"
                >
                  Your Name
                </label>
                <input
                  id="home-contact-name"
                  type="text"
                  required
                  maxLength={INPUT_LIMITS.NAME_MAX}
                  value={inquiryName}
                  onChange={(e) => {
                    setInquiryName(e.target.value.slice(0, INPUT_LIMITS.NAME_MAX));
                    if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    if (inquiryError) setInquiryError(null);
                  }}
                  placeholder="Alex Smith"
                  className={`w-full h-12 px-4 rounded-[12px] bg-[var(--bg)] border text-base text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30 ${
                    fieldErrors.name
                      ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                      : 'border-[var(--line)] focus:border-[var(--gold)]'
                  }`}
                />
                {fieldErrors.name && (
                  <p role="alert" className="text-xs text-[var(--danger)] pt-1">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="home-contact-email"
                  className="block text-sm font-medium text-[var(--ink)]"
                >
                  Your Email Address
                </label>
                <input
                  id="home-contact-email"
                  type="email"
                  required
                  maxLength={INPUT_LIMITS.EMAIL_MAX}
                  value={inquiryEmail}
                  onChange={(e) => {
                    setInquiryEmail(e.target.value.slice(0, INPUT_LIMITS.EMAIL_MAX));
                    if (fieldErrors.email)
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    if (inquiryError) setInquiryError(null);
                  }}
                  placeholder="alex@company.com"
                  className={`w-full h-12 px-4 rounded-[12px] bg-[var(--bg)] border text-base text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30 ${
                    fieldErrors.email
                      ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                      : 'border-[var(--line)] focus:border-[var(--gold)]'
                  }`}
                />
                {fieldErrors.email && (
                  <p role="alert" className="text-xs text-[var(--danger)] pt-1">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="home-contact-note"
                    className="block text-sm font-medium text-[var(--ink)]"
                  >
                    Project Brief, IT Support Ticket, or Inquiry
                  </label>
                  <span className="font-mono text-xs text-[var(--ink-2)] shrink-0 tabular-nums">
                    {inquiryNote.length} / {INPUT_LIMITS.MESSAGE_MAX}
                  </span>
                </div>
                <textarea
                  id="home-contact-note"
                  required
                  rows={4}
                  maxLength={INPUT_LIMITS.MESSAGE_MAX}
                  value={inquiryNote}
                  onChange={(e) => {
                    setInquiryNote(e.target.value.slice(0, INPUT_LIMITS.MESSAGE_MAX));
                    if (fieldErrors.note) setFieldErrors((prev) => ({ ...prev, note: undefined }));
                    if (inquiryError) setInquiryError(null);
                  }}
                  placeholder="Describe your IT support requirement, remote administration task, or web project..."
                  className={`w-full p-4 rounded-[12px] bg-[var(--bg)] border text-base text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30 resize-y min-h-[120px] ${
                    fieldErrors.note
                      ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                      : 'border-[var(--line)] focus:border-[var(--gold)]'
                  }`}
                />
                {fieldErrors.note && (
                  <p role="alert" className="text-xs text-[var(--danger)] pt-1">
                    {fieldErrors.note}
                  </p>
                )}
              </div>

              {inquiryError && !fieldErrors.name && !fieldErrors.email && !fieldErrors.note && (
                <div
                  role="alert"
                  className="p-3.5 rounded-[12px] bg-[var(--surface-2)] border border-[var(--danger)] text-[var(--danger)] text-xs font-medium"
                >
                  {inquiryError}
                </div>
              )}

              {inquiryStatus === 'direct_ready' && (
                <div className="p-4 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] space-y-3">
                  <div className="flex items-start gap-2 text-xs text-[var(--success)] font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Inquiry logged and pre-addressed for <strong>{recipientEmail}</strong>. You
                      can also send directly via your email client:
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                    <a
                      href={getDirectComposeUrls().gmailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-allow-navigation="true"
                      className="h-12 px-5 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--on-gold)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Mail className="w-4 h-4 shrink-0" />
                      <span>Open Gmail Web (Pre-Filled)</span>
                    </a>
                    <a
                      href={getDirectComposeUrls().mailtoUrl}
                      data-allow-navigation="true"
                      className="h-12 px-5 rounded-[12px] bg-[var(--surface)] hover:border-[var(--gold)] border border-[var(--line)] text-sm font-medium text-[var(--ink)] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <ExternalLink className="w-4 h-4 text-[var(--gold)] shrink-0" />
                      <span>Open Default Mail Client</span>
                    </a>
                  </div>
                </div>
              )}

              {inquiryStatus === 'smtp_success' && (
                <div className="p-4 rounded-[12px] bg-[var(--surface-2)] border border-[var(--success)] text-[var(--success)] text-sm font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Message transmitted directly to {recipientEmail} via Gmail SMTP.</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={inquiryStatus === 'sending'}
                  className="w-full sm:w-auto h-12 px-6 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] disabled:opacity-50 text-[var(--on-gold)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  {inquiryStatus === 'sending' ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin shrink-0" />
                      <span>Dispatching Inquiry...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5 shrink-0" />
                      <span>Send Direct Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </Container>
      </section>

      {/* 15. Profiles & Support (#verified, --bg) */}
      <section
        id="verified"
        data-explain="verified"
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a, button, input, textarea')) {
            onSectionClick?.('verified');
          }
        }}
        className={`reveal-section section-band w-full bg-[var(--bg)] border-b border-[var(--line)] cursor-pointer scroll-mt-16 lg:scroll-mt-[72px] transition-colors ${
          isHighlighted('verified') ? 'ring-1 ring-inset ring-[var(--gold)]' : ''
        }`}
      >
        <Container className="space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <div className="flex justify-center">
              <span className="eyebrow">Verified identity links</span>
            </div>
            <h2 className="font-heading font-semibold text-[var(--ink)]">
              Official Profiles and Verified Networks
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {verifiedProfiles.map((item) => (
              <a
                key={item.label}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                data-allow-navigation="true"
                className="link-card flex items-center justify-between gap-3 px-4 py-3.5 min-h-[56px] min-w-0 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.icon}
                  <div className="min-w-0">
                    <span className="text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--gold-text)] block leading-snug">
                      {item.label}
                    </span>
                    <span className="text-xs font-mono text-[var(--ink-2)] block break-all">
                      {item.sublabel}
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[var(--ink-2)] group-hover:text-[var(--gold)] shrink-0" />
              </a>
            ))}
          </div>

          {/* Collapsed Wallet Accordion ("Support the project") */}
          {Array.isArray(profile.cryptoWallets) && profile.cryptoWallets.length > 0 && (
            <div className="pt-4 border-t border-[var(--line)]">
              <button
                type="button"
                aria-expanded={isWalletsOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsWalletsOpen((v) => !v);
                }}
                className="w-full sm:w-auto min-h-[48px] px-5 rounded-[12px] bg-[var(--surface)] hover:border-[var(--gold)] border border-[var(--line)] text-sm font-semibold text-[var(--ink)] inline-flex items-center justify-between gap-3 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-[var(--gold)] shrink-0" />
                  <span>Support the project</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[var(--gold)] shrink-0 transition-transform duration-200 ${
                    isWalletsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isWalletsOpen && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                  {profile.cryptoWallets.map((wallet, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] min-w-0"
                    >
                      <div className="min-w-0 space-y-1">
                        <span className="text-xs font-semibold text-[var(--gold-text)] uppercase block">
                          {wallet.type}
                        </span>
                        <span className="block font-mono text-xs text-[var(--ink-2)] break-all leading-relaxed">
                          {wallet.address}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyWallet(wallet.address, idx);
                        }}
                        title={`Copy ${wallet.type} address`}
                        aria-label={`Copy ${wallet.type} address`}
                        className="min-w-[44px] min-h-[44px] rounded-[12px] bg-[var(--surface-2)] hover:border-[var(--gold)] border border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--gold-text)] shrink-0 inline-flex items-center justify-center cursor-pointer"
                      >
                        {copiedWalletIndex === idx ? (
                          <Check className="w-4 h-4 text-[var(--success)]" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Container>
      </section>

      {/* 16. Partners & Sponsors (ONE Section, --surface-2) */}
      {renderBeforeFooter}

      {/* 17. Footer (--bg) */}
      <footer className="w-full pt-16 pb-24 sm:pb-16 text-sm text-[var(--ink-2)] bg-[var(--bg)] border-t border-[var(--line)]">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-[var(--line)]">
            {/* Brand + Subscribe + PWA */}
            <div className="lg:col-span-4 space-y-4 min-w-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--gold)] text-[var(--on-gold)] flex items-center justify-center font-heading font-bold text-sm shrink-0">
                  MRS
                </div>
                <div className="min-w-0">
                  <p className="font-heading font-semibold text-base text-[var(--ink)] truncate">
                    {PORTFOLIO_OWNER.brandName}
                  </p>
                  <p className="text-xs font-mono text-[var(--ink-2)] truncate">
                    IT Support &amp; Web Management
                  </p>
                </div>
              </div>

              <p className="text-sm text-[var(--ink-2)] leading-relaxed max-w-[65ch]">
                Receive email briefings when new platforms or guides launch, or install the
                standalone app on your device.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenAuthModal?.('signup')}
                  className="h-12 px-5 rounded-[12px] bg-[var(--surface)] hover:border-[var(--gold)] border border-[var(--line)] text-sm font-semibold text-[var(--gold-text)] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>Subscribe to Briefings</span>
                </button>
                <PWAInstallButton variant="footer" />
              </div>
            </div>

            {/* 3 Link Columns (Portfolio, Verified Profiles, Trust & Standards) */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-6 lg:gap-8 min-w-0">
              <div className="space-y-3 min-w-0">
                <h3 className="text-sm font-semibold text-[var(--gold-text)]">Portfolio</h3>
                <nav
                  aria-label="Footer Site Map"
                  className="flex flex-col gap-1 text-sm text-[var(--ink-2)]"
                >
                  <a
                    href="/about"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    About
                  </a>
                  <a
                    href="/services"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    Services ({(profile.whatICanHelpWith || []).length})
                  </a>
                  <a
                    href="/platforms"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    Platforms ({(profile.projects || []).length})
                  </a>
                  <a
                    href="/updates"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    Lab Updates
                  </a>
                  <a
                    href="/guides"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    Guides ({SITE_COUNTS.guides})
                  </a>
                  <a
                    href="/contact"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    Contact
                  </a>
                </nav>
              </div>

              <div className="space-y-3 min-w-0">
                <h3 className="text-sm font-semibold text-[var(--gold-text)]">Verified Profiles</h3>
                <nav
                  aria-label="Verified Public Social Profiles"
                  className="flex flex-col gap-1 text-sm text-[var(--ink-2)]"
                >
                  <a
                    href={
                      sanitizeSafeHref(profile.socials.gravatarUrl) ||
                      'https://gravatar.com/mrxshahin'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    Gravatar
                  </a>
                  <a
                    href={
                      sanitizeSafeHref(profile.socials.linkedinUrl) ||
                      'https://www.linkedin.com/in/mrmahbubur'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    LinkedIn
                  </a>
                  <a
                    href={
                      sanitizeSafeHref(profile.socials.githubUrl) ||
                      'https://github.com/mrmahbubur'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    GitHub
                  </a>
                  <a
                    href={sanitizeSafeHref(profile.socials.xUrl) || 'https://x.com/Mrshahinx'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    X
                  </a>
                  <a
                    href={
                      sanitizeSafeHref(profile.socials.blueskyUrl) ||
                      'https://bsky.app/profile/mrxshahin.bsky.social'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    Bluesky
                  </a>
                  <a
                    href={
                      sanitizeSafeHref(profile.socials.wordpressUrl) ||
                      'https://mrxshahin.wordpress.com'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    WordPress
                  </a>
                  <a
                    href="https://mrxshahin.blogspot.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    Blogger
                  </a>
                </nav>
              </div>

              <div className="col-span-2 sm:col-span-1 space-y-3 min-w-0">
                <h3 className="text-sm font-semibold text-[var(--gold-text)]">
                  Trust and Standards
                </h3>
                <nav
                  aria-label="Trust and Policies"
                  className="flex flex-col gap-1 text-sm text-[var(--ink-2)]"
                >
                  <a
                    href="/disclosure"
                    className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
                  >
                    Advertising and Partner Disclosure
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePolicyTab('verification-policy');
                      setShowPoliciesModal(true);
                    }}
                    className="min-h-[44px] inline-flex items-center text-left hover:text-[var(--gold-text)] cursor-pointer"
                  >
                    Verification and Privacy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePolicyTab('ai-ethics-policy');
                      setShowPoliciesModal(true);
                    }}
                    className="min-h-[44px] inline-flex items-center text-left hover:text-[var(--gold-text)] cursor-pointer"
                  >
                    AI Ethics
                  </button>
                </nav>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-xs text-[var(--ink-2)]">
            <p>
              {backendPolicies?.copyrightText ||
                `© 2024–${new Date().getFullYear()} M R S · IT Support Professional & Web Manager`}
              {' · '}
              Last updated:{' '}
              <time dateTime={SITE_LAST_UPDATED_ISO} className="font-mono">
                {SITE_LAST_UPDATED_HUMAN}
              </time>
            </p>

            <nav
              aria-label="Legal Links"
              className="flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--ink-2)]"
            >
              <a
                href="/privacy"
                className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
              >
                Privacy Policy
              </a>
              <a
                href="/terms"
                className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
              >
                Terms of Service
              </a>
              <a
                href="/data-deletion"
                className="min-h-[44px] inline-flex items-center hover:text-[var(--gold-text)]"
              >
                Data Deletion
              </a>
            </nav>
          </div>
        </Container>
      </footer>

      {/* Project Preview Modal (z-[70]) */}
      {inspectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-lightbox-title"
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectedProject(null);
          }}
        >
          <div className="relative w-full max-w-2xl rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-panel)] overflow-hidden animate-scaleUp">
            <div className="flex items-center justify-between px-6 py-4 bg-[var(--surface-2)] border-b border-[var(--line)]">
              <div className="min-w-0 pr-4">
                <span className="text-xs font-semibold text-[var(--gold-text)] block">
                  {inspectedProject.badge || inspectedProject.category || 'Verified Platform'}
                </span>
                <h3
                  id="project-lightbox-title"
                  className="text-lg font-heading font-semibold text-[var(--ink)]"
                >
                  {cleanProjectTitle(inspectedProject.title)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedProject(null)}
                aria-label="Close project preview"
                className="min-w-[44px] min-h-[44px] rounded-[12px] text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface)] inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <WebsiteThumbnail
                url={sanitizeSafeHref(inspectedProject.link) || 'https://gravatar.com/mrxshahin'}
                title={cleanProjectTitle(inspectedProject.title)}
                badge={inspectedProject.badge || inspectedProject.category}
                customImage={inspectedProject.customThumbnail}
                isUnavailable={
                  inspectedProject.badge === 'UNAVAILABLE' ||
                  inspectedProject.badge === 'IN DEVELOPMENT'
                }
                className="rounded-xl overflow-hidden"
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-[var(--ink-2)]">
                    Platform Overview and Architecture
                  </h4>
                  <span className="text-xs font-mono text-[var(--gold-text)] truncate">
                    {(() => {
                      try {
                        return new URL(
                          sanitizeSafeHref(inspectedProject.link) ||
                            'https://gravatar.com/mrxshahin'
                        ).hostname.replace(/^www\./, '');
                      } catch {
                        return 'verified-platform';
                      }
                    })()}
                  </span>
                </div>
                <p className="text-base text-[var(--ink-2)] leading-[1.65] max-w-[65ch]">
                  {inspectedProject.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--line)]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSectionClick?.(inspectedProject.id)}
                    className="min-h-[44px] px-4 rounded-[12px] bg-[var(--surface-2)] hover:border-[var(--gold)] border border-[var(--line)] text-xs font-semibold text-[var(--gold-text)] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span>Narrate</span>
                  </button>

                  {onAskAboutProject && (
                    <button
                      type="button"
                      onClick={() => {
                        const proj = inspectedProject;
                        setInspectedProject(null);
                        onAskAboutProject(proj);
                      }}
                      className="min-h-[44px] px-4 rounded-[12px] bg-[var(--surface-2)] hover:border-[var(--gold)] border border-[var(--line)] text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-4 h-4 text-[var(--gold)] shrink-0" />
                      <span>Ask Camellia AI</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      safeCopyText(
                        sanitizeSafeHref(inspectedProject.link) || 'https://gravatar.com/mrxshahin'
                      );
                      setCopiedProjectUrl(true);
                      if (projectUrlTimerRef.current) clearTimeout(projectUrlTimerRef.current);
                      projectUrlTimerRef.current = setTimeout(() => setCopiedProjectUrl(false), 2000);
                    }}
                    className="min-h-[44px] px-4 rounded-[12px] bg-[var(--surface-2)] hover:border-[var(--gold)] border border-[var(--line)] text-xs font-mono text-[var(--ink-2)] hover:text-[var(--ink)] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    {copiedProjectUrl ? (
                      <Check className="w-4 h-4 text-[var(--success)] shrink-0" />
                    ) : (
                      <Copy className="w-4 h-4 shrink-0" />
                    )}
                    <span>{copiedProjectUrl ? 'Copied' : 'Copy URL'}</span>
                  </button>
                </div>

                <a
                  href={sanitizeSafeHref(inspectedProject.link) || 'https://gravatar.com/mrxshahin'}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-allow-navigation="true"
                  className="h-12 px-6 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--on-gold)] text-sm font-semibold inline-flex items-center gap-2 ml-auto whitespace-nowrap"
                >
                  <span>Visit Live Platform</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Site Policies Modal */}
      <SitePoliciesModal
        isOpen={showPoliciesModal}
        onClose={() => setShowPoliciesModal(false)}
        defaultTab={activePolicyTab}
      />
    </div>
  );
};
