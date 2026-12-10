import React, { useState, useMemo, useEffect } from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { BioProfile, Project } from '../types';
import { WebsiteThumbnail } from './WebsiteThumbnail';
import { DownloadCvBar } from './DownloadCvBar';
import { type FaceVerificationAudit } from './FaceVerificationModal';
import { SitePoliciesModal } from './SitePoliciesModal';
import { AdSlot } from './AdSlot';
import { PWAInstallButton } from './PWAInstallButton';
import { TrustAndStatsStrip } from '../sections/TrustAndStatsStrip';
import { ServicesAndSkillsSection } from '../sections/ServicesAndSkillsSection';
import { ExperienceTimelineSection } from '../sections/ExperienceTimelineSection';
import { WhatsNewLabStrip } from '../sections/WhatsNewLabStrip';
import { TestimonialsFaqSection } from '../sections/TestimonialsFaqSection';
import {
  DEFAULT_SITE_SETTINGS,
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
  ScanFace,
  BadgeCheck,
} from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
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
import { type AuthSessionUser } from '../lib/firebase';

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
  verifiedPersonaPass?: FaceVerificationAudit | null;
  onOpenPersonaVerify?: () => void;
  onPassVerified?: (audit: FaceVerificationAudit | null) => void;
  renderBeforeFooter?: React.ReactNode;
  siteSettings?: SiteSettingsData;
  labUpdates?: LabUpdateEntry[];
  labLoading?: boolean;
}

type ProjectFilterCategory = 'all' | 'web' | 'iptv' | 'commerce' | 'charity';

const sectionVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: (customDelay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      delay: customDelay,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

const cardContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.03,
    },
  },
};

const cardItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export const GravatarProfile: React.FC<GravatarProfileProps> = ({
  profile,
  activeExplainKey,
  onSendInquiry,
  onAnnounceDownload,
  onSectionClick,
  currentUser,
  onOpenAuthModal,
  onOpenSearch,
  onOpenLiveVoice,
  onAskAboutProject,
  verifiedPersonaPass,
  onOpenPersonaVerify,
  onPassVerified,
  renderBeforeFooter,
  siteSettings,
  labUpdates = [],
  labLoading = false,
}) => {
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryNote, setInquiryNote] = useState('');
  const [inquiryError, setInquiryError] = useState<string | null>(null);
  const [inquiryStatus, setInquiryStatus] = useState<'idle' | 'sending' | 'smtp_success' | 'direct_ready'>('idle');
  const [lastDirectUrls, setLastDirectUrls] = useState<{ gmailUrl: string; mailtoUrl: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedWalletIndex, setCopiedWalletIndex] = useState<number | null>(null);
  const [showPoliciesModal, setShowPoliciesModal] = useState<boolean>(false);
  const [activePolicyTab, setActivePolicyTab] = useState<string>('terms-of-service');
  const [backendPolicies, setBackendPolicies] = useState<{ copyrightText?: string; effectiveYear?: number } | null>(null);

  useEffect(() => {
    fetch('/api/policies/current')
      .then((r) => r.json())
      .then((data) => {
        if (data?.copyrightText) setBackendPolicies(data);
      })
      .catch(() => {});
  }, []);
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);
  const [projectFilter, setProjectFilter] = useState<ProjectFilterCategory>('all');
  const [projectSearchQuery, setProjectSearchQuery] = useState('');
  const [inspectedProject, setInspectedProject] = useState<Project | null>(null);
  const [copiedProjectUrl, setCopiedProjectUrl] = useState(false);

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
    navigator.clipboard.writeText(address);
    setCopiedWalletIndex(index);
    setTimeout(() => setCopiedWalletIndex(null), 2000);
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

    if (!trimmedName) {
      setInquiryError('Please enter your name before sending an inquiry.');
      return;
    }
    if (!isValidEmailAddress(cleanedEmail)) {
      setInquiryError('Please enter a valid reply-to email address (e.g. alex@company.com).');
      return;
    }
    if (!trimmedMessage) {
      setInquiryError('Please enter your inquiry or support request details.');
      return;
    }

    setInquiryStatus('sending');

    const trimmedSubject = sanitizeSingleLineText(
      `Portfolio Inquiry from ${trimmedName}`,
      INPUT_LIMITS.SUBJECT_MAX
    );

    const result = await onSendInquiry(trimmedName, cleanedEmail, trimmedMessage);
    if (result && result.success === false) {
      setInquiryStatus('idle');
      setInquiryError(result.error || 'Unable to process your inquiry. Please verify your inputs.');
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
      if (fErr instanceof Error && fErr.message.toLowerCase().includes('permission')) {
        handleFirestoreError(fErr, OperationType.CREATE, 'inquiries');
      }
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
      setTimeout(() => {
        setInquiryStatus('idle');
      }, 7000);
      setInquiryName('');
      setInquiryEmail('');
      setInquiryNote('');
    } else {
      setInquiryStatus('direct_ready');
    }
  };

  const getDirectComposeUrls = () => {
    const cleanName = sanitizeSingleLineText(inquiryName, INPUT_LIMITS.NAME_MAX) || 'Visitor';
    const cleanMail = sanitizeEmailInput(inquiryEmail, INPUT_LIMITS.EMAIL_MAX) || 'visitor@example.com';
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
    navigator.clipboard.writeText(recipientEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 3000);
  };

  const handleCopyProfileUrl = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = window.location.href || profile.socials?.gravatarUrl || 'https://gravatar.com/mrxshahin';
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${profile.ownerName || 'M R S'} — Executive Portfolio & AI Concierge`,
          text: profile.roleTitle,
          url,
        });
        return;
      } catch {
        // User cancelled or Web Share unsupported in current context; fall back to copy
      }
    }
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const isHighlighted = (key: string) => activeExplainKey === key;
  const avatarImageSrc = profile.avatarUrl || '/mrs_profile_avatar.webp';
  const gravatarHandle = profile.gravatarUsername || 'mrxshahin';

  const shouldReduceMotion = useReducedMotion();

  const activeSectionVariants: Variants = shouldReduceMotion
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.2 } },
      }
    : sectionVariants;

  const activeContainerVariants: Variants = shouldReduceMotion
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.15 } },
      }
    : cardContainerVariants;

  const activeItemVariants: Variants = shouldReduceMotion
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.15 } },
      }
    : cardItemVariants;

  // Categorize projects for clean segmented filtering
  const classifyProject = (proj: Project): ProjectFilterCategory => {
    const checkStr = `${proj.id} ${proj.category || ''} ${proj.title || ''} ${proj.badge || ''}`.toLowerCase();
    if (checkStr.includes('iptv') || checkStr.includes('stream') || checkStr.includes('apk') || /\btv\b/.test(checkStr)) {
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
    if (checkStr.includes('charity') || checkStr.includes('humanitarian') || checkStr.includes('foundation')) {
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

  // Strip certificate, course, IELTS, and academic education references from site bio narrative
  // (all certificates and academic education details remain preserved exclusively inside the CV PDF)
  const cleanSiteBioNarrative = (rawBio: string) => {
    if (!rawBio) return '';
    return rawBio
      .replace(/\s*I hold a comprehensive 360-hour basic computer course certification[^.\n]*\./gi, '')
      .split(/\r?\n/)
      .filter((line) => {
        const lower = line.toLowerCase();
        if (/\*\*\s*certified:\s*\*\*/i.test(lower) || /360-hour|360 hrs|course certification|\bielts\b/i.test(lower)) {
          return false;
        }
        if (/academic education|bachelor of social science|sylhet government college|tajpur degree college|mongol chondi/i.test(lower)) {
          return false;
        }
        return true;
      })
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  };

  return (
    <div className="w-full selection:bg-[var(--gold)]/25">
      {/* 1. Architectural Editorial Split Hero + Typographic Ledger Bar */}
      <motion.header
        id="profile-header"
        data-explain="header"
        variants={activeSectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        custom={0}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a, button, input, textarea')) {
            onSectionClick?.('header');
          }
        }}
        className={`relative w-full overflow-hidden bg-[var(--bg)] architectural-grid border-b border-[var(--border)] transition-all duration-200 group cursor-pointer ${
          isHighlighted('header') ? 'ring-1 ring-inset ring-[var(--gold)]/60' : ''
        }`}
      >
        {/* Top Asymmetric Split Hero Canvas */}
        <div className="editorial-container py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Column: High-Clarity Executive Positioning & Action Tiers */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
              <div className="space-y-6">
                {/* Unboxed Credential Eyebrow (Zero-Pill Discipline) */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--gold)] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Verified Executive Portfolio</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{profile.location || 'Global / Remote'}</span>
                  <span aria-hidden="true">·</span>
                  <span>@{gravatarHandle}</span>
                </div>

                {/* Bold Architectural Display Headline */}
                <div className="space-y-3">
                  <h1
                    className="text-4xl sm:text-5xl lg:text-6xl font-heading font-extrabold tracking-tight text-[var(--text)]"
                    style={{ textWrap: 'balance' }}
                  >
                    {profile.ownerName || 'M R S'}
                  </h1>
                  <p
                    className="text-lg sm:text-xl lg:text-2xl font-heading font-semibold text-[var(--gold)] leading-snug max-w-2xl"
                    style={{ textWrap: 'balance' }}
                  >
                    {profile.roleTitle}
                  </p>
                </div>

                {/* Clear Summary Explaining Scope at First Glance */}
                <p className="text-[15px] sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-[64ch]">
                  Practical remote IT support, structured documentation, Microsoft 365 administration, and multi-platform web operations — built so founders, distributed teams, and everyday users stay fast and trouble-free across time zones.
                </p>

                {/* Instant Clarity 3-Pillar Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[var(--border-subtle)]">
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono font-semibold text-[var(--gold)] tabular-nums block">
                      01 · Support
                    </span>
                    <p className="text-xs font-semibold text-[var(--text)]">Windows, Android &amp; Network</p>
                    <p className="text-xs text-[var(--text-muted)]">Troubleshooting &amp; diagnostics</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono font-semibold text-[var(--gold)] tabular-nums block">
                      02 · Administration
                    </span>
                    <p className="text-xs font-semibold text-[var(--text)]">Microsoft 365 &amp; Docs</p>
                    <p className="text-xs text-[var(--text-muted)]">Workflows &amp; structured QA</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono font-semibold text-[var(--gold)] tabular-nums block">
                      03 · Platforms
                    </span>
                    <p className="text-xs font-semibold text-[var(--text)]">WordPress, Web &amp; Media</p>
                    <p className="text-xs text-[var(--text-muted)]">Publishing &amp; live portals</p>
                  </div>
                </div>
              </div>

              {/* Primary CTA & Utility Strip */}
              <div className="pt-6 border-t border-[var(--border)] space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="/contact"
                    className="px-6 py-3 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs sm:text-sm font-semibold transition-all duration-150 inline-flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[44px] shadow-sm"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>Start a Project / Contact</span>
                  </a>

                  <a
                    href="#cv-download-bar"
                    className="px-5 py-3 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--text)] hover:text-[var(--gold)] text-xs sm:text-sm font-medium transition-all duration-150 inline-flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    <Download className="w-4 h-4 text-[var(--gold)] shrink-0" />
                    <span>Download CV (PDF)</span>
                  </a>

                  <a
                    href={sanitizeSafeHref(profile.socials?.calendlyUrl) || 'https://calendly.com/mrxshahin'}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-allow-navigation="true"
                    className="px-4 py-3 rounded-xl bg-transparent hover:bg-[var(--panel)] border border-transparent hover:border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--gold)] text-xs sm:text-sm font-medium transition-all duration-150 inline-flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    <Calendar className="w-4 h-4 text-[var(--gold)] shrink-0" />
                    <span>Book Consultation</span>
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--text-secondary)]">
                  {onOpenLiveVoice && (
                    <button
                      type="button"
                      onClick={onOpenLiveVoice}
                      className="inline-flex items-center gap-1.5 font-semibold text-[var(--gold)] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap py-1"
                    >
                      <Radio className="w-3.5 h-3.5 shrink-0" />
                      <span>Live Voice AI</span>
                    </button>
                  )}

                  {onOpenSearch && (
                    <button
                      type="button"
                      onClick={onOpenSearch}
                      title="Semantic Search across Projects, Services & Guides (Ctrl+K)"
                      className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)] hover:text-[var(--gold)] cursor-pointer whitespace-nowrap py-1"
                    >
                      <Search className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
                      <span>Search Site</span>
                      <kbd className="hidden sm:inline font-mono text-[10px] text-[var(--text-muted)] px-1.5 py-0.5 rounded bg-[var(--panel)] border border-[var(--border)]">
                        ⌘K
                      </kbd>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyProfileUrl}
                    className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)] hover:text-[var(--gold)] cursor-pointer whitespace-nowrap py-1"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--success-text)] shrink-0" />
                        <span className="text-[var(--success-text)]">Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
                        <span>Share Portfolio</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Framed Editorial Portrait & Voice Studio Card */}
            <div className="lg:col-span-5 flex">
              <div className="w-full rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-panel)] overflow-hidden flex flex-col justify-between">
                {/* Frame Header Bar */}
                <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                  {verifiedPersonaPass ? (
                    <span className="inline-flex items-center gap-1.5 text-[var(--success-text)] font-semibold">
                      <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>Face Pass · {verifiedPersonaPass.confidence}%</span>
                    </span>
                  ) : (
                    <span className="text-[var(--text-secondary)] font-medium">Executive Portrait</span>
                  )}
                  <span className="text-[var(--gold)]">Live Gravatar Sync</span>
                </div>

                {/* Studio Portrait Stage with Crisp Architectural Corner Brackets */}
                <div className="relative flex-1 min-h-[250px] p-6 sm:p-8 flex items-center justify-center bg-[var(--bg-elevated)]/55">
                  <div className="relative p-3">
                    <span aria-hidden="true" className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[var(--gold)]/70 rounded-tl-sm" />
                    <span aria-hidden="true" className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[var(--gold)]/70 rounded-tr-sm" />
                    <span aria-hidden="true" className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[var(--gold)]/70 rounded-bl-sm" />
                    <span aria-hidden="true" className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[var(--gold)]/70 rounded-br-sm" />

                    <div
                      className={`w-44 h-44 sm:w-52 sm:h-52 rounded-2xl bg-[var(--panel)] overflow-hidden border-2 shadow-[var(--shadow-panel)] group-hover:scale-[1.015] transition-transform duration-200 ${
                        verifiedPersonaPass ? 'border-emerald-500/80' : 'border-[var(--gold)]/75'
                      }`}
                    >
                      <img
                        src={avatarImageSrc}
                        alt={profile.displayName || profile.ownerName || 'M R S'}
                        width={208}
                        height={208}
                        loading="eager"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          if (
                            img.src !== window.location.origin + '/mrs_profile_avatar.webp' &&
                            !img.src.endsWith('/mrs_profile_avatar.webp') &&
                            !img.src.endsWith('/mrs_profile_avatar.jpg')
                          ) {
                            img.src = '/mrs_profile_avatar.webp';
                          } else if (!img.src.endsWith('/mrs_profile_avatar.jpg')) {
                            img.src = '/mrs_profile_avatar.jpg';
                          }
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div
                      className={`absolute bottom-5 right-5 px-2.5 py-1 rounded-lg shadow-md flex items-center gap-1 text-[11px] font-mono font-semibold ${
                        verifiedPersonaPass
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[var(--gold)] text-[var(--gold-ink)]'
                      }`}
                      title={
                        verifiedPersonaPass
                          ? `Biometric Face Pass Active (${verifiedPersonaPass.verificationId || 'Verified'})`
                          : 'Verified Executive Identity'
                      }
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>Verified</span>
                    </div>
                  </div>
                </div>

                {/* Integrated Bottom Voice & Verification Controls */}
                <div className="p-5 border-t border-[var(--border)] bg-[var(--panel)] space-y-2.5 text-left">
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Click any card or section to hear <strong className="text-[var(--text)]">{profile.personaName || 'Camellia'}</strong> narrate details in your language.
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSectionClick?.('header');
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--gold)] text-xs font-semibold transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Play Executive Audio Intro</span>
                  </button>

                  {onOpenPersonaVerify && (
                    <button
                      type="button"
                      id="hero-persona-face-verify-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenPersonaVerify();
                      }}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-medium transition-colors duration-150 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        verifiedPersonaPass
                          ? 'bg-emerald-500/12 hover:bg-emerald-500/20 text-[var(--success-text)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--gold)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      {verifiedPersonaPass ? (
                        <>
                          <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Face Verified · {verifiedPersonaPass.confidence}%
                            {verifiedPersonaPass.verificationId ? ` (${verifiedPersonaPass.verificationId})` : ''}
                          </span>
                        </>
                      ) : (
                        <>
                          <ScanFace className="w-3.5 h-3.5 shrink-0 text-[var(--gold)]" />
                          <span>Verify Visitor Face with {profile.personaName || 'Camellia'}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Proof & Stats Trust Strip Below Hero */}
        <TrustAndStatsStrip settings={siteSettings || DEFAULT_SITE_SETTINGS} />
      </motion.header>

      {/* Contextual Cloud & Remote Ops Sponsor Banner */}
      <div className="editorial-container py-5">
        <AdSlot
          format="468x60"
          contextZone="hero-cloud"
          initialIndex={0}
          label="Cloud & Remote IT Partner"
        />
      </div>

      {/* What's New & Lab Highlights Strip */}
      <WhatsNewLabStrip updates={labUpdates} loading={labLoading} />

      {/* 2. About & Executive Capabilities Dossier */}
      <motion.section
        id="bio"
        data-explain="bio"
        variants={activeSectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        custom={0.05}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a, button, input, textarea')) {
            onSectionClick?.('bio');
          }
        }}
        className={`w-full py-14 sm:py-16 bg-[var(--bg-elevated)] border-y border-[var(--border)] transition-all duration-200 cursor-pointer ${
          isHighlighted('bio') ? 'ring-1 ring-inset ring-[var(--gold)]/60' : ''
        }`}
      >
        <div className="editorial-container">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9 pb-5 border-b border-[var(--border)]">
            <div>
              <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider block mb-1.5">
                Section 01 · Official Dossier
              </span>
              <h2
                className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-[var(--text)]"
                style={{ textWrap: 'balance' }}
              >
                About &amp; Executive Capabilities
              </h2>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSectionClick?.('bio');
              }}
              className="self-start sm:self-auto px-4 py-2 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-hover)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] text-xs font-medium text-[var(--gold)] transition-colors duration-150 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>Narrate Biography</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column: Editorial Bio Narrative */}
            <div className="lg:col-span-7 space-y-4 font-body leading-relaxed text-[var(--text)]">
              {profile.gravatarBio ? (
                (() => {
                  const renderInlineMarkdown = (raw: string) => {
                    const parts = raw.split(/(\*\*[^*]+\*\*)/g);
                    return parts.map((part, i) => {
                      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
                        return (
                          <strong key={i} className="text-[var(--text)] font-semibold">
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
                          const headingText = trimmed.replace(/^#{1,4}\s+/, '').replace(/\*\*/g, '').trim();
                          return (
                            <h3
                              key={idx}
                              className="text-base sm:text-lg font-heading font-semibold text-[var(--gold)] pt-3 pb-1 tracking-tight"
                            >
                              {headingText}
                            </h3>
                          );
                        }

                        if (
                          (trimmed.startsWith('**') && trimmed.endsWith('**')) ||
                          (trimmed.endsWith(':') && !trimmed.includes('\n')) ||
                          (/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\s*\*\*[^*]+\*\*$/u.test(trimmed) && !trimmed.includes('\n'))
                        ) {
                          const headingText = trimmed.replace(/\*\*/g, '').trim();
                          return (
                            <h3
                              key={idx}
                              className="text-base sm:text-lg font-heading font-semibold text-[var(--gold)] pt-3 pb-1 tracking-tight"
                            >
                              {headingText}
                            </h3>
                          );
                        }

                        if (trimmed.startsWith('*') && trimmed.endsWith('*') && !trimmed.startsWith('**') && !trimmed.includes('\n')) {
                          const italicText = trimmed.replace(/^\*|\*$/g, '').trim();
                          return (
                            <p
                              key={idx}
                              className="text-sm sm:text-base font-heading italic text-[var(--gold)] font-medium pb-1"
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
                              (lineIdx === 0 && /^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\s*\*\*/u.test(lTrim))
                            ) {
                              introLines.push(lTrim.replace(/^#{1,4}\s+/, ''));
                            } else if (/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(lTrim)) {
                              listItems.push(lTrim);
                            } else if (lTrim) {
                              introLines.push(lTrim);
                            }
                          });

                          return (
                            <div key={idx} className="space-y-2.5">
                              {introLines.length > 0 && (
                                <h3 className="text-sm sm:text-base font-heading text-[var(--gold)] font-semibold leading-relaxed pt-1">
                                  {renderInlineMarkdown(introLines.join(' '))}
                                </h3>
                              )}
                              {listItems.length > 0 && (
                                <ul className="space-y-2 pl-1">
                                  {listItems.map((item, itemIdx) => {
                                    const boldMatch = item.match(/^\*\*([^*]+)\*\*(.*)/);
                                    if (boldMatch) {
                                      return (
                                        <li
                                          key={itemIdx}
                                          className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed flex items-start gap-2.5"
                                        >
                                          <span className="text-[var(--gold)] font-mono select-none">·</span>
                                          <span>
                                            <strong className="text-[var(--text)] font-semibold">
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
                                        className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed flex items-start gap-2.5"
                                      >
                                        <span className="text-[var(--gold)] font-mono select-none">·</span>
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
                            className="text-sm sm:text-base text-[var(--text-secondary)] font-normal leading-relaxed max-w-[66ch]"
                          >
                            {renderInlineMarkdown(trimmed)}
                          </p>
                        );
                      })}

                      {allBlocks.length > 4 && (
                        <div className="pt-3">
                          <button
                            type="button"
                            id="toggle-about-details-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsAboutExpanded(!isAboutExpanded);
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-hover)] border border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--gold)] text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap"
                          >
                            <span>{isAboutExpanded ? 'Show Concise Summary' : 'Read Full Executive Narrative'}</span>
                            {isAboutExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5 text-[var(--gold)]" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-[var(--gold)]" />
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  );
                })()
              ) : (
                <p className="font-body text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {profile.aboutDetails}
                </p>
              )}
            </div>

            {/* Right Column: Unified Crisp Dossier Ledger (Avoids Nested Box Stack) */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] divide-y divide-[var(--border)] overflow-hidden">
                {profile.whatICanHelpWith && profile.whatICanHelpWith.length > 0 && (
                  <div className="p-6 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm font-heading font-bold text-[var(--text)]">
                        <Briefcase className="w-4 h-4 text-[var(--gold)] shrink-0" />
                        <span>Remote Services &amp; Solutions</span>
                      </div>
                      <a href="/services" onClick={(e) => e.stopPropagation()} className="text-[11px] font-mono text-[var(--gold)] hover:underline">
                        Full Scope →
                      </a>
                    </div>
                    <ul className="space-y-2.5">
                      {profile.whatICanHelpWith.map((service, idx) => (
                        <li
                          key={idx}
                          className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed flex items-start gap-2.5"
                        >
                          <span className="font-mono text-[var(--gold)] font-semibold tabular-nums shrink-0">
                            0{idx + 1}.
                          </span>
                          <span>{service}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {profile.languages && profile.languages.length > 0 && (
                  <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-heading font-bold text-[var(--text)]">
                      <Globe className="w-4 h-4 text-[var(--gold)] shrink-0" />
                      <span>Working Languages</span>
                    </div>
                    <div className="divide-y divide-[var(--border-subtle)]">
                      {profile.languages.map((lang, idx) => (
                        <div key={idx} className="py-2 first:pt-0.5 last:pb-0 flex items-center justify-between gap-3">
                          <span className="text-xs sm:text-sm font-semibold text-[var(--text)]">
                            {lang.name}
                          </span>
                          <span className="text-xs font-mono text-[var(--gold)]">
                            {lang.level}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-5 bg-[var(--bg-elevated)]/50 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--text)]">
                      Full Executive Resume (PDF)
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Certificates &amp; education inside downloadable CV
                    </p>
                  </div>
                  <a
                    href="#cv-download-bar"
                    className="px-3.5 py-2 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                  >
                    Open CV
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Executive Services & Categorized Skills Directory */}
      <ServicesAndSkillsSection onSectionClick={onSectionClick} />

      {/* Track Record & Experience Timeline */}
      <ExperienceTimelineSection />

      {/* Contextual Productivity & M365 Banner */}
      <div className="editorial-container py-5">
        <div className="hidden md:block">
          <AdSlot
            format="728x90"
            contextZone="credentials-productivity"
            initialIndex={0}
            label="Featured Partner · MS 365 & Cloud Workspaces"
          />
        </div>
        <div className="block md:hidden">
          <AdSlot
            format="468x60"
            contextZone="credentials-productivity"
            initialIndex={0}
            label="Featured Partner · MS 365 & Cloud Workspaces"
          />
        </div>
      </div>

      {/* 3. Featured Platforms & Projects — Asymmetric Flagship Bento + 3-Col Directory */}
      <motion.section
        id="links"
        data-explain="links"
        variants={activeSectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        custom={0}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a, button, input, textarea')) {
            onSectionClick?.('links');
          }
        }}
        className={`w-full py-14 sm:py-16 bg-[var(--bg)] border-b border-[var(--border)] transition-all duration-200 cursor-pointer ${
          isHighlighted('links') ? 'ring-1 ring-inset ring-[var(--gold)]/60' : ''
        }`}
      >
        <div className="editorial-container">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-9 pb-5 border-b border-[var(--border)]">
            <div>
              <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider block mb-1.5">
                Section 02 · Live Ventures
              </span>
              <h2
                className="text-2xl sm:text-3xl font-heading font-bold text-[var(--text)] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Featured Platforms &amp; Live Systems
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Explore interactive architecture overviews, read platform guides, or launch directly
              </p>
            </div>

            {/* Search Input + Interactive Segmented Category Filter Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 no-speak">
              <div className="relative min-w-[200px] sm:w-56">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={projectSearchQuery}
                  onChange={(e) => setProjectSearchQuery(e.target.value)}
                  placeholder="Search projects..."
                  aria-label="Filter projects by keyword"
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-[var(--panel)] border border-[var(--border)] focus:border-[var(--gold)] outline-none text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] shadow-[var(--shadow-card)]"
                />
              </div>

              <div
                className="flex items-center gap-1 p-1 rounded-xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] overflow-x-auto"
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
                      const docAny = document as any;
                      if (!shouldReduceMotion && typeof docAny.startViewTransition === 'function') {
                        docAny.startViewTransition(() => setProjectFilter(tab.id));
                      } else {
                        setProjectFilter(tab.id);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.96] cursor-pointer whitespace-nowrap shrink-0 touch-manipulation ${
                      active
                        ? 'bg-[var(--gold)] text-[var(--gold-ink)] font-semibold shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--panel-hover)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
              </div>
            </div>
          </div>

          {filteredProjects.length === 0 && (
            <div className="p-8 rounded-2xl bg-[var(--panel)] border border-[var(--border)] text-center space-y-3 mb-6 no-speak">
              <p className="text-sm font-medium text-[var(--text)]">
                No projects match &ldquo;{projectSearchQuery}&rdquo; under the selected filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setProjectFilter('all');
                  setProjectSearchQuery('');
                }}
                className="px-4 py-2 rounded-lg bg-[var(--gold)] text-[var(--gold-ink)] text-xs font-semibold cursor-pointer"
              >
                Reset Project Filters
              </button>
            </div>
          )}

          {/* Flagship Feature Bento Card (First Item in Filter) */}
          {filteredProjects.length > 0 && (() => {
            const lead = filteredProjects[0];
            const leadActive =
              isHighlighted(lead.id) || isHighlighted(lead.id.replace('proj-', ''));
            const leadTitle = cleanProjectTitle(lead.title);
            const leadUrl = sanitizeSafeHref(lead.link) || 'https://gravatar.com/mrxshahin';
            const leadDomain = (() => {
              try {
                return new URL(leadUrl).hostname.replace(/^www\./, '');
              } catch {
                return 'live-platform';
              }
            })();

            return (
              <div
                data-explain={lead.id}
                onClick={() => onSectionClick?.(lead.id)}
                className={`mb-7 rounded-2xl bg-[var(--panel)] border shadow-[var(--shadow-panel)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch cursor-pointer transition-all duration-200 group ${
                  leadActive
                    ? 'border-[var(--gold)] ring-1 ring-[var(--gold)]/60'
                    : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="lg:col-span-6 p-4 sm:p-5 bg-[var(--bg-elevated)]/60 flex items-center">
                  <WebsiteThumbnail
                    url={leadUrl}
                    title={leadTitle}
                    badge={lead.badge || lead.category}
                    customImage={lead.customThumbnail}
                    className="w-full rounded-xl overflow-hidden border border-[var(--border)]"
                  />
                </div>

                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
                      <span className="text-[var(--gold)] font-semibold uppercase tracking-wider">
                        Featured Flagship
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{lead.badge || lead.category || 'Platform'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{leadDomain}</span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-heading font-bold text-[var(--text)] group-hover:text-[var(--gold)] transition-colors">
                      <a
                        href={`/platforms/${getPlatformSlug(lead)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="hover:text-[var(--gold)]"
                      >
                        {leadTitle}
                      </a>
                    </h3>

                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                      {lead.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSectionClick?.(lead.id);
                        }}
                        className="px-3 py-2 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--gold)] flex items-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[var(--gold)]" />
                        <span>Narrate</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectedProject(lead);
                          onSectionClick?.(lead.id);
                        }}
                        className="px-3 py-2 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text)] flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[var(--gold)]" />
                        <span>Preview</span>
                      </button>

                      <a
                        href={`/projects/${getPlatformSlug(lead)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="px-3 py-2 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-xs font-mono text-[var(--gold)] hover:underline"
                      >
                        Case Study
                      </a>
                    </div>

                    <a
                      href={leadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-allow-navigation="true"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSectionClick?.(lead.id);
                      }}
                      className="px-4 py-2 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span>Open Platform</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Spacious 3-Column Bento Grid for Remaining Platforms */}
          <motion.div
            variants={activeContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredProjects.slice(1).map((proj, idx) => {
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
              const faviconUrl = domain
                ? `https://www.google.com/s2/favicons?domain=${domain}&sz=64`
                : null;

              const projectIcon = (() => {
                if (checkStr.includes('apk') || checkStr.includes('download')) {
                  return <Download className="w-4 h-4" />;
                }
                if (checkStr.includes('app') || checkStr.includes('mobile')) {
                  return <Smartphone className="w-4 h-4" />;
                }
                if (checkStr.includes('iptv') || checkStr.includes('stream') || checkStr.includes('tv')) {
                  return <Tv className="w-4 h-4" />;
                }
                if (checkStr.includes('store') || checkStr.includes('commerce') || checkStr.includes('shop')) {
                  return <ShoppingBag className="w-4 h-4" />;
                }
                if (checkStr.includes('charity') || checkStr.includes('humanitarian') || checkStr.includes('foundation')) {
                  return <HeartHandshake className="w-4 h-4" />;
                }
                if (checkStr.includes('blog') || checkStr.includes('guide') || checkStr.includes('article')) {
                  return <BookOpen className="w-4 h-4" />;
                }
                if (checkStr.includes('ai') || checkStr.includes('assistant') || checkStr.includes('bot')) {
                  return <Sparkles className="w-4 h-4" />;
                }
                return <Globe className="w-4 h-4" />;
              })();

              return (
                <motion.div
                  variants={activeItemVariants}
                  key={`${proj.id || 'proj'}-${idx}`}
                  data-explain={proj.id}
                  onPointerMove={(e) => {
                    if (e.pointerType === 'touch') return;
                    const el = e.currentTarget;
                    const rect = el.getBoundingClientRect();
                    el.style.setProperty('--mx', `${Math.round(e.clientX - rect.left)}px`);
                    el.style.setProperty('--my', `${Math.round(e.clientY - rect.top)}px`);
                  }}
                  onClick={() => {
                    onSectionClick?.(proj.id);
                  }}
                  className={`link-card futuristic-card-glow w-full p-5 rounded-2xl transition-all duration-200 group flex flex-col justify-between cursor-pointer ${
                    isProjActive
                      ? 'bg-[var(--panel-raised)] ring-1 ring-[var(--gold)]/70 shadow-[var(--shadow-panel)]'
                      : ''
                  }`}
                >
                  <div>
                    {/* Live Website Screenshot Thumbnail */}
                    <WebsiteThumbnail
                      url={projectUrl}
                      title={cleanTitle}
                      badge={proj.badge || proj.category}
                      customImage={proj.customThumbnail}
                      className="mb-4 rounded-xl overflow-hidden border border-[var(--border-subtle)]"
                    />

                    {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)] mb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[var(--gold)] truncate max-w-[170px]">
                        {faviconUrl ? (
                          <img
                            src={faviconUrl}
                            alt=""
                            aria-hidden="true"
                            width={14}
                            height={14}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                            className="w-3.5 h-3.5 object-contain shrink-0"
                          />
                        ) : (
                          projectIcon
                        )}
                        <span className="truncate">{domain}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{proj.badge || proj.category || 'Platform'}</span>
                    </div>

                    <h3 className="text-base sm:text-lg font-heading font-semibold text-[var(--text)] group-hover:text-[var(--gold)] transition-colors duration-150 line-clamp-1">
                      <a
                        href={`/platforms/${getPlatformSlug(proj)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="hover:text-[var(--gold)] transition-colors"
                      >
                        {cleanTitle}
                      </a>
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed font-normal line-clamp-2">
                      {proj.description}
                    </p>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="flex items-center justify-between gap-2 pt-3.5 mt-4 border-t border-[var(--border-subtle)]">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSectionClick?.(proj.id);
                        }}
                        title="Listen to Camellia explain this platform"
                        className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--panel-hover)] border border-[var(--border)] hover:border-[var(--border-strong)] text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--gold)] transition-colors duration-150 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Volume2 className="w-3 h-3 text-[var(--gold)] shrink-0" />
                        <span>Narrate</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectedProject(proj);
                          onSectionClick?.(proj.id);
                        }}
                        title="Inspect full platform overview"
                        className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--panel-hover)] border border-[var(--border)] hover:border-[var(--border-strong)] text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors duration-150 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-3 h-3 text-[var(--gold)] shrink-0" />
                        <span>Preview</span>
                      </button>

                      <a
                        href={`/projects/${getPlatformSlug(proj)}`}
                        onClick={(e) => e.stopPropagation()}
                        title={`Read case study & FAQ for ${cleanTitle}`}
                        className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--panel-hover)] border border-[var(--border)] hover:border-[var(--border-strong)] text-[11px] font-mono text-[var(--gold)] hover:underline transition-colors duration-150 whitespace-nowrap"
                      >
                        Case Study
                      </a>
                    </div>

                    <a
                      href={projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-allow-navigation="true"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSectionClick?.(proj.id);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[var(--gold)]/15 hover:bg-[var(--gold)] border border-[var(--gold)]/30 text-[var(--gold)] hover:text-[var(--gold-ink)] text-xs font-medium transition-colors duration-150 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </motion.section>

      {/* Contextual Media, Streaming & Dev Banner (Paired with Live Ventures & IPTV Platforms) */}
      <div className="editorial-container py-5">
        <div className="hidden md:block">
          <AdSlot
            format="728x90"
            contextZone="projects-media"
            initialIndex={0}
            label="Partner Spotlight · Streaming, Apps & Web Automation"
          />
        </div>
        <div className="block md:hidden">
          <AdSlot
            format="468x60"
            contextZone="projects-media"
            initialIndex={0}
            label="Partner Spotlight · Streaming & Apps"
          />
        </div>
      </div>

      {/* 4. Interests & Core Competencies — Divided Horizontal Index Matrix */}
      <motion.section
        id="interests"
        data-explain="interests"
        variants={activeSectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.12 }}
        custom={0}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a, button, input, textarea')) {
            onSectionClick?.('interests');
          }
        }}
        className={`w-full py-14 sm:py-16 bg-[var(--bg-elevated)] border-y border-[var(--border)] transition-all duration-200 group cursor-pointer ${
          isHighlighted('interests') ? 'ring-1 ring-inset ring-[var(--gold)]/60' : ''
        }`}
      >
        <div className="editorial-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9 pb-5 border-b border-[var(--border)]">
            <div>
              <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider block mb-1.5">
                Section 03 · Capabilities Matrix
              </span>
              <h2
                className="text-2xl sm:text-3xl font-heading font-bold text-[var(--text)] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Core Competencies &amp; Technical Focus
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--gold)]">
              {(profile.interests || []).map((interest, idx) => (
                <React.Fragment key={interest}>
                  {idx > 0 && <span className="text-[var(--text-muted)]">·</span>}
                  <span>{interest}</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          <motion.div
            variants={activeContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            className="rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[var(--border)] overflow-hidden"
          >
            {(profile.skillsList || []).map((group, idx) => (
              <motion.div
                variants={activeItemVariants}
                key={idx}
                className="p-6 hover:bg-[var(--panel-raised)]/55 transition-colors duration-150 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--border-subtle)]">
                    <h3 className="font-heading text-base font-bold text-[var(--text)]">
                      <span className="font-mono text-[var(--gold)] mr-2 tabular-nums">
                        0{idx + 1}.
                      </span>
                      {group.category}
                    </h3>
                    <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums shrink-0">
                      {(group.skills || []).length}
                    </span>
                  </div>

                  <ul className="space-y-2 text-xs sm:text-sm text-[var(--text-secondary)]">
                    {(group.skills || []).map((skill) => (
                      <li key={skill} className="flex items-start gap-2">
                        <span className="text-[var(--gold)] font-mono shrink-0" aria-hidden="true">·</span>
                        <span className="text-[var(--text)] font-medium">{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Contextual Cybersecurity & Zero-Trust Banner */}
      <div className="editorial-container py-5">
        <div className="hidden md:block">
          <AdSlot
            format="728x90"
            contextZone="security-privacy"
            initialIndex={0}
            label="Verified Security Partner · Endpoint Defense & Privacy"
          />
        </div>
        <div className="block md:hidden">
          <AdSlot
            format="468x60"
            contextZone="security-privacy"
            initialIndex={0}
            label="Verified Security Partner"
          />
        </div>
      </div>

      {/* 5. Official Profiles & Verified Networks Section */}
      <motion.section
        id="verified"
        data-explain="verified"
        variants={activeSectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.12 }}
        custom={0}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a, button, input, textarea')) {
            onSectionClick?.('verified');
          }
        }}
        className={`w-full py-14 sm:py-16 bg-[var(--bg)] border-b border-[var(--border)] transition-all duration-200 group cursor-pointer ${
          isHighlighted('verified') ? 'ring-1 ring-inset ring-[var(--gold)]/60' : ''
        }`}
      >
        <div className="editorial-container">
          <div className="flex items-end justify-between gap-3 mb-9 pb-5 border-b border-[var(--border)]">
            <div>
              <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider block mb-1.5">
                Section 04 · Verified Identity Links
              </span>
              <h2
                className="text-2xl sm:text-3xl font-heading font-bold text-[var(--text)] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Official Profiles &amp; Verified Networks
              </h2>
            </div>
          </div>

        <motion.div
          variants={activeContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.05 }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5"
        >
          {/* Gravatar Hub */}
          <motion.a
            variants={activeItemVariants}
            href={sanitizeSafeHref(profile.socials.gravatarUrl) || 'https://gravatar.com/mrxshahin'}
            target="_blank"
            rel="noopener noreferrer"
            data-allow-navigation="true"
            className="futuristic-card-glow flex items-center justify-between p-3.5 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-colors duration-150 group/item"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <div className="truncate">
                <span className="text-xs font-semibold text-[var(--text)] block truncate">
                  Executive Profile Hub
                </span>
                <span className="text-[10px] font-mono text-[var(--text-muted)] block truncate">
                  @{gravatarHandle}
                </span>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover/item:text-[var(--gold)] shrink-0" />
          </motion.a>

          {/* WordPress */}
          <motion.a
            variants={activeItemVariants}
            href={sanitizeSafeHref(profile.socials.wordpressUrl) || 'https://mrxshahin.wordpress.com'}
            target="_blank"
            rel="noopener noreferrer"
            data-allow-navigation="true"
            className="futuristic-card-glow flex items-center justify-between p-3.5 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-colors duration-150 group/item"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <BookOpen className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <div className="truncate">
                <span className="text-xs font-semibold text-[var(--text)] block truncate">
                  WordPress
                </span>
                <span className="text-[10px] font-mono text-[var(--text-muted)] block truncate">
                  Official Site
                </span>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover/item:text-[var(--gold)] shrink-0" />
          </motion.a>

          {/* LinkedIn */}
          <motion.a
            variants={activeItemVariants}
            href={sanitizeSafeHref(profile.socials.linkedinUrl) || 'https://www.linkedin.com/in/mrmahbubur'}
            target="_blank"
            rel="noopener noreferrer"
            data-allow-navigation="true"
            className="futuristic-card-glow flex items-center justify-between p-3.5 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-colors duration-150 group/item"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Linkedin className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <div className="truncate">
                <span className="text-xs font-semibold text-[var(--text)] block truncate">
                  LinkedIn
                </span>
                <span className="text-[10px] font-mono text-[var(--text-muted)] block truncate">
                  /in/mrmahbubur
                </span>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover/item:text-[var(--gold)] shrink-0" />
          </motion.a>

          {/* GitHub */}
          <motion.a
            variants={activeItemVariants}
            href={sanitizeSafeHref(profile.socials.githubUrl) || 'https://github.com/mrmahbubur'}
            target="_blank"
            rel="noopener noreferrer"
            data-allow-navigation="true"
            className="futuristic-card-glow flex items-center justify-between p-3.5 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-colors duration-150 group/item"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Github className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <div className="truncate">
                <span className="text-xs font-semibold text-[var(--text)] block truncate">
                  GitHub
                </span>
                <span className="text-[10px] font-mono text-[var(--text-muted)] block truncate">
                  @mrmahbubur
                </span>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover/item:text-[var(--gold)] shrink-0" />
          </motion.a>

          {/* X */}
          <motion.a
            variants={activeItemVariants}
            href={sanitizeSafeHref(profile.socials.xUrl) || 'https://x.com/Mrshahinx'}
            target="_blank"
            rel="noopener noreferrer"
            data-allow-navigation="true"
            className="futuristic-card-glow flex items-center justify-between p-3.5 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-colors duration-150 group/item"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Twitter className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <div className="truncate">
                <span className="text-xs font-semibold text-[var(--text)] block truncate">
                  X (Twitter)
                </span>
                <span className="text-[10px] font-mono text-[var(--text-muted)] block truncate">
                  @Mrshahinx
                </span>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover/item:text-[var(--gold)] shrink-0" />
          </motion.a>

          {/* Bluesky */}
          <motion.a
            variants={activeItemVariants}
            href={sanitizeSafeHref(profile.socials.blueskyUrl) || 'https://bsky.app/profile/mrxshahin.bsky.social'}
            target="_blank"
            rel="noopener noreferrer"
            data-allow-navigation="true"
            className="futuristic-card-glow flex items-center justify-between p-3.5 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-colors duration-150 group/item"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Globe className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <div className="truncate">
                <span className="text-xs font-semibold text-[var(--text)] block truncate">
                  Bluesky
                </span>
                <span className="text-[10px] font-mono text-[var(--text-muted)] block truncate">
                  mrxshahin.bsky
                </span>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover/item:text-[var(--gold)] shrink-0" />
          </motion.a>

          {/* Calendly */}
          <motion.a
            variants={activeItemVariants}
            href={sanitizeSafeHref(profile.socials.calendlyUrl) || 'https://calendly.com/mrxshahin'}
            target="_blank"
            rel="noopener noreferrer"
            data-allow-navigation="true"
            className="futuristic-card-glow flex items-center justify-between p-3.5 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-colors duration-150 group/item"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Calendar className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <div className="truncate">
                <span className="text-xs font-semibold text-[var(--text)] block truncate">
                  Calendly
                </span>
                <span className="text-[10px] font-mono text-[var(--text-muted)] block truncate">
                  Book Meeting
                </span>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover/item:text-[var(--gold)] shrink-0" />
          </motion.a>

          {/* Cloud / Admin Web Portal */}
          {(() => {
            const adminProj = (profile.projects || []).find((p) => /cloud|admin/i.test(`${p.id} ${p.title}`));
            const portalUrl =
              sanitizeSafeHref(adminProj?.link) ||
              sanitizeSafeHref(profile.socials.contactForm) ||
              'https://mrmahbubur.github.io/Admin/';
            let portalHost = 'mrmahbubur.github.io';
            try {
              portalHost = new URL(portalUrl).hostname.replace(/^www\./, '');
            } catch {}
            return (
              <motion.a
                variants={activeItemVariants}
                href={portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-allow-navigation="true"
                className="futuristic-card-glow flex items-center justify-between p-3.5 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-colors duration-150 group/item"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Globe className="w-4 h-4 text-[var(--gold)] shrink-0" />
                  <div className="truncate">
                    <span className="text-xs font-semibold text-[var(--text)] block truncate">
                      Cloud Admin Portal
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] block truncate">
                      {portalHost}
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover/item:text-[var(--gold)] shrink-0" />
              </motion.a>
            );
          })()}

          {/* Optional Goodreads if present in Gravatar */}
          {(profile.socials.goodreadsUrl ||
            (profile.verifiedAccounts || []).some((acc) => /goodreads/i.test(acc.name || acc.shortname || ''))) && (
            <motion.a
              variants={activeItemVariants}
              href={
                sanitizeSafeHref(
                  profile.socials.goodreadsUrl ||
                    (profile.verifiedAccounts || []).find((acc) =>
                      /goodreads/i.test(acc.name || acc.shortname || '')
                    )?.url
                ) || 'https://www.goodreads.com/mrxshahin'
              }
              target="_blank"
              rel="noopener noreferrer"
              data-allow-navigation="true"
              className="futuristic-card-glow flex items-center justify-between p-3.5 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-colors duration-150 group/item"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <BookOpen className="w-4 h-4 text-[var(--gold)] shrink-0" />
                <div className="truncate">
                  <span className="text-xs font-semibold text-[var(--text)] block truncate">
                    Goodreads
                  </span>
                  <span className="text-[10px] font-mono text-[var(--text-muted)] block truncate">
                    Reading List
                  </span>
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover/item:text-[var(--gold)] shrink-0" />
            </motion.a>
          )}
        </motion.div>

        {/* Verified Crypto Wallets */}
        {Array.isArray(profile.cryptoWallets) && profile.cryptoWallets.length > 0 && (
          <div className="mt-8 pt-6 border-t border-[var(--border-subtle)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <span className="font-mono text-xs text-[var(--text-secondary)] font-medium">
                Verified Decentralized Wallet Addresses
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {profile.cryptoWallets.map((wallet, idx) => (
                <div
                  key={idx}
                  className="futuristic-card-glow flex items-center justify-between p-3.5 rounded-xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] text-xs font-mono"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <span className="text-[var(--gold)] font-bold uppercase shrink-0">
                      {wallet.type}
                    </span>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                    <span className="truncate text-[var(--text-secondary)] text-[11px]" title={wallet.address}>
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
                    className="p-1.5 rounded-lg bg-[var(--panel-raised)] hover:bg-[var(--panel-hover)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--gold)] transition-colors shrink-0 cursor-pointer"
                  >
                    {copiedWalletIndex === idx ? (
                      <Check className="w-3.5 h-3.5 text-[var(--success-text)]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      </motion.section>

      {/* Contextual Web Hosting & Global CDN Banner */}
      <div className="editorial-container py-5">
        <div className="hidden md:block">
          <AdSlot
            format="728x90"
            contextZone="hosting-community"
            initialIndex={0}
            label="Network Partner · Edge Hosting & CDN Acceleration"
          />
        </div>
        <div className="block md:hidden">
          <AdSlot
            format="468x60"
            contextZone="hosting-community"
            initialIndex={0}
            label="Network Partner · Edge Hosting"
          />
        </div>
      </div>

      {/* Testimonials & Verified Collaborator Notes + Executive FAQs */}
      <TestimonialsFaqSection />

      {/* 6. Direct Contact & Guaranteed Delivery (AGENTS.md Rule 5 Compliant) */}
      <motion.section
        id="contact"
        data-explain="contact"
        variants={activeSectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        custom={0}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a, button, input, textarea, form')) {
            onSectionClick?.('contact');
          }
        }}
        className={`w-full py-14 sm:py-16 bg-[var(--bg-elevated)] border-y border-[var(--border)] transition-all duration-200 cursor-pointer ${
          isHighlighted('contact') ? 'ring-1 ring-inset ring-[var(--gold)]/60' : ''
        }`}
      >
        <div className="editorial-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-9 pb-5 border-b border-[var(--border)]">
            <div>
              <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider block mb-1.5">
                Section 05 · Direct Desk
              </span>
              <h2
                className="text-2xl sm:text-3xl font-heading font-bold text-[var(--text)] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Direct Contact &amp; Consultation Dispatch
              </h2>
            </div>
            <p className="text-xs font-mono text-[var(--text-muted)]">
              Recipient: {recipientEmail}
            </p>
          </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          {/* Left Column: Verified Contact Details & 1-Click Direct Compose Actions */}
          <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
            <div className="futuristic-card-glow p-5 rounded-xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
              <div>
                <span className="font-mono text-[11px] text-[var(--text-muted)] block mb-1">
                  Verified Target Recipient
                </span>
                <div className="flex items-center justify-between gap-2">
                  <a
                    href={sanitizeMailtoHref(recipientEmail)}
                    className="font-mono text-sm sm:text-base text-[var(--gold)] hover:underline flex items-center gap-2 break-all font-semibold"
                  >
                    <Mail className="w-4 h-4 text-[var(--gold)] shrink-0" />
                    <span>{recipientEmail}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    title="Copy Email Address"
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--panel-raised)] hover:bg-[var(--panel-hover)] border border-[var(--border)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--gold)] transition-colors shrink-0 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--success-text)]" />
                        <span className="text-[var(--success-text)]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5 text-xs font-mono">
                <div className="flex items-center justify-between text-[var(--text-secondary)]">
                  <span className="text-[var(--text-muted)]">Direct Phone:</span>
                  <a
                    href={`tel:${sanitizePhoneHref(profile.socials?.phone)}`}
                    className="hover:text-[var(--gold)] transition-colors tabular-nums"
                  >
                    {profile.socials?.phone || '+8809611056361'}
                  </a>
                </div>
                <div className="flex items-center justify-between text-[var(--text-secondary)]">
                  <span className="text-[var(--text-muted)]">Operating Base:</span>
                  <span>{profile.location || 'Global / Remote'}</span>
                </div>
              </div>

              {/* Direct 1-Click Compose Buttons on Contact Card (Rule 5) */}
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                <span className="font-mono text-[11px] text-[var(--text-muted)] block">
                  1-Click Direct Compose
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <a
                    href={getDirectComposeUrls().gmailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-allow-navigation="true"
                    className="px-3 py-2 rounded-lg bg-[var(--panel-raised)] hover:bg-[var(--panel-hover)] border border-[var(--border)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text)] hover:text-[var(--gold)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
                    <span>Open Gmail Web</span>
                  </a>

                  <a
                    href={getDirectComposeUrls().mailtoUrl}
                    data-allow-navigation="true"
                    className="px-3 py-2 rounded-lg bg-[var(--panel-raised)] hover:bg-[var(--panel-hover)] border border-[var(--border)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text)] hover:text-[var(--gold)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
                    <span>Default Mail App</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="futuristic-card-glow p-5 rounded-xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] flex items-center justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] text-[var(--text-muted)] block">
                  Live Calendar Scheduling
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[var(--text)] mt-0.5">
                  Book a 1-on-1 IT Consultation
                </p>
              </div>
              <a
                href={sanitizeSafeHref(profile.socials.calendlyUrl) || 'https://calendly.com/mrxshahin'}
                target="_blank"
                rel="noopener noreferrer"
                data-allow-navigation="true"
                className="px-3.5 py-2 rounded-lg bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>Calendly</span>
              </a>
            </div>
          </div>

          {/* Right Column: Direct Message Form with Automatic 1-Click Fallback */}
          <form
            onSubmit={handleFormSubmit}
            className="futuristic-card-glow lg:col-span-7 space-y-4 p-5 sm:p-6 rounded-xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)]"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={INPUT_LIMITS.NAME_MAX}
                  value={inquiryName}
                  onChange={(e) => {
                    setInquiryName(e.target.value.slice(0, INPUT_LIMITS.NAME_MAX));
                    if (inquiryError) setInquiryError(null);
                  }}
                  placeholder="Alex Smith"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] focus:border-[var(--gold)] text-xs sm:text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30 transition-all duration-150"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Your Email Address
                </label>
                <input
                  type="email"
                  required
                  maxLength={INPUT_LIMITS.EMAIL_MAX}
                  value={inquiryEmail}
                  onChange={(e) => {
                    setInquiryEmail(e.target.value.slice(0, INPUT_LIMITS.EMAIL_MAX));
                    if (inquiryError) setInquiryError(null);
                  }}
                  placeholder="alex@company.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] focus:border-[var(--gold)] text-xs sm:text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30 transition-all duration-150"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Project Brief, IT Support Ticket, or Inquiry
                </label>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  {inquiryNote.length} / {INPUT_LIMITS.MESSAGE_MAX}
                </span>
              </div>
              <textarea
                required
                rows={4}
                maxLength={INPUT_LIMITS.MESSAGE_MAX}
                value={inquiryNote}
                onChange={(e) => {
                  setInquiryNote(e.target.value.slice(0, INPUT_LIMITS.MESSAGE_MAX));
                  if (inquiryError) setInquiryError(null);
                }}
                placeholder="Describe your IT support requirement, remote administration task, or web project..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] focus:border-[var(--gold)] text-xs sm:text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30 transition-all duration-150 resize-none"
              />
            </div>

            {inquiryError && (
              <div role="alert" className="p-3 rounded-lg bg-rose-500/12 border border-rose-500/30 text-[var(--danger-text)] text-xs font-medium">
                {inquiryError}
              </div>
            )}

            {inquiryStatus === 'direct_ready' && (
              <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3">
                <div className="flex items-center gap-2 text-xs text-[var(--success-text)] font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Inquiry logged and pre-addressed for <strong>{recipientEmail}</strong>. Choose a 1-click dispatch option below if you also wish to send directly from your email client:
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={getDirectComposeUrls().gmailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-allow-navigation="true"
                    className="px-3.5 py-2 rounded-lg bg-[var(--gold)] hover:bg-[var(--gold-hover)] active:scale-[0.97] text-[var(--gold-ink)] text-xs font-semibold transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap touch-manipulation shadow-xs hover:shadow-sm"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span>Open Gmail Web (Pre-Filled)</span>
                  </a>
                  <a
                    href={getDirectComposeUrls().mailtoUrl}
                    data-allow-navigation="true"
                    className="px-3.5 py-2 rounded-lg bg-[var(--panel)] hover:bg-[var(--panel-hover)] border border-[var(--border)] text-xs font-medium text-[var(--text)] hover:text-[var(--gold)] active:scale-[0.97] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap touch-manipulation"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
                    <span>Open Default Mail Client</span>
                  </a>
                </div>
              </div>
            )}

            {inquiryStatus === 'smtp_success' && (
              <div className="p-3.5 rounded-lg bg-emerald-500/12 border border-emerald-500/30 text-[var(--success-text)] text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Message transmitted directly to {recipientEmail} via Gmail SMTP!</span>
              </div>
            )}

            <button
              type="submit"
              disabled={inquiryStatus === 'sending'}
              className="w-full py-3 px-5 rounded-lg bg-[var(--gold)] hover:bg-[var(--gold-hover)] active:scale-[0.985] disabled:opacity-50 text-[var(--gold-ink)] text-xs sm:text-sm font-semibold transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-center gap-2 cursor-pointer shadow-xs hover:shadow-md min-h-[44px] touch-manipulation"
            >
              {inquiryStatus === 'sending' ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Dispatching Inquiry to {recipientEmail}...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Direct Message to M R S</span>
                </>
              )}
            </button>
          </form>
        </div>
        </div>
      </motion.section>

      {/* Download M R S CV Bar with Biometric Face Verification */}
      <motion.div
        variants={activeSectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        custom={0}
      >
        <DownloadCvBar
          profile={profile}
          settings={siteSettings}
          uid={currentUser?.uid}
          verifiedPass={verifiedPersonaPass}
          onAnnounceDownload={onAnnounceDownload}
          onPassVerified={onPassVerified}
        />
      </motion.div>

      {/* Technical Guides & Resources Strip */}
      <section
        aria-labelledby="home-guides-strip-heading"
        className="w-full py-14 sm:py-16 bg-[var(--bg-elevated)] border-y border-[var(--border)]"
      >
        <div className="editorial-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 pb-5 border-b border-[var(--border)]">
            <div>
              <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider block mb-1.5">
                Knowledge Base · {SITE_COUNTS.guides} Guides
              </span>
              <h2 id="home-guides-strip-heading" className="text-2xl sm:text-3xl font-heading font-bold text-[var(--text)] tracking-tight">
                Technical Guides &amp; Resources
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Structured troubleshooting checklists, Microsoft 365 workflows, and our reusable guide template
              </p>
            </div>
            <a
              href="/guides"
              className="self-start sm:self-auto px-4 py-2 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--gold)] transition-colors whitespace-nowrap"
            >
              Explore All {SITE_COUNTS.guides} Guides &rarr;
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {GUIDES_CATALOG.map((guide) => (
              <article key={guide.slug} className="p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] flex flex-col justify-between space-y-4 transition-colors">
                <div className="space-y-2">
                  <span className="text-[11px] font-mono text-[var(--gold)] block">
                    {guide.isTemplate ? 'Reusable Template' : 'Practical Guide'} &middot;{' '}
                    <time dateTime={guide.updatedDate}>{guide.updatedDate}</time>
                  </span>
                  <h3 className="text-base sm:text-lg font-heading font-semibold text-[var(--text)]">
                    <a href={`/guides/${guide.slug}`} className="hover:text-[var(--gold)] transition-colors">
                      {guide.title}
                    </a>
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                    {guide.directAnswer}
                  </p>
                </div>
                <a
                  href={`/guides/${guide.slug}`}
                  className="text-xs font-semibold text-[var(--gold)] hover:underline pt-3 border-t border-[var(--border-subtle)] inline-flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Open Guide</span>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Sponsored Directory & Pre-Footer Banner Showcase */}
      {renderBeforeFooter}

      {/* 7. Clean Editorial Footer */}
      <motion.footer
        variants={activeSectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        custom={0}
        className="w-full pt-12 pb-24 sm:pb-16 text-center text-xs text-[var(--text-muted)] bg-[var(--bg)] border-t border-[var(--border)]"
      >
        <div className="editorial-container space-y-4">
        <div className="max-w-2xl mx-auto text-center text-xs text-[var(--text-secondary)] leading-relaxed px-4">
          <p>
            To receive official email briefings when new platforms launch, click{' '}
            <button
              type="button"
              className="text-[var(--gold)] font-semibold cursor-pointer hover:underline"
              onClick={() => onOpenAuthModal?.('signup')}
            >
              Sign In
            </button>{' '}
            in the navigation bar.
          </p>
        </div>

        <nav aria-label="Footer Site Map" className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 text-xs text-[var(--text-secondary)]">
          <a href="/about" className="hover:text-[var(--gold)] transition-colors">
            About
          </a>
          <span aria-hidden="true">·</span>
          <a href="/services" className="hover:text-[var(--gold)] transition-colors">
            Services ({(profile.whatICanHelpWith || []).length})
          </a>
          <span aria-hidden="true">·</span>
          <a href="/platforms" className="hover:text-[var(--gold)] transition-colors">
            Platforms ({(profile.projects || []).length})
          </a>
          <span aria-hidden="true">·</span>
          <a href="/updates" className="hover:text-[var(--gold)] transition-colors">
            Lab Updates
          </a>
          <span aria-hidden="true">·</span>
          <a href="/guides" className="hover:text-[var(--gold)] transition-colors">
            Guides ({SITE_COUNTS.guides})
          </a>
          <span aria-hidden="true">·</span>
          <a href="/contact" className="hover:text-[var(--gold)] transition-colors">
            Contact
          </a>
          <span aria-hidden="true">·</span>
          <a href="/disclosure" className="hover:text-[var(--gold)] transition-colors">
            Sponsored Partners
          </a>
        </nav>

        {/* Real Semantic Trust Pages + Interactive Governance Modals */}
        <nav aria-label="Trust &amp; Policies" className="flex flex-wrap items-center justify-center gap-2 sm:gap-3.5 text-[11px] sm:text-xs text-[var(--text-muted)] pt-1">
          <a href="/privacy" className="hover:text-[var(--gold)] transition-colors">
            Privacy Policy
          </a>
          <span aria-hidden="true">·</span>
          <a href="/terms" className="hover:text-[var(--gold)] transition-colors">
            Terms of Service
          </a>
          <span aria-hidden="true">·</span>
          <a href="/data-deletion" className="hover:text-[var(--gold)] transition-colors">
            Data Deletion
          </a>
          <span aria-hidden="true">·</span>
          <a href="/disclosure" className="hover:text-[var(--gold)] transition-colors">
            Advertising &amp; Partner Disclosure
          </a>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => {
              setActivePolicyTab('verification-policy');
              setShowPoliciesModal(true);
            }}
            className="hover:text-[var(--gold)] transition-colors cursor-pointer"
          >
            Biometric Standards
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => {
              setActivePolicyTab('ai-ethics-policy');
              setShowPoliciesModal(true);
            }}
            className="hover:text-[var(--gold)] transition-colors cursor-pointer"
          >
            AI Ethics
          </button>
          <PWAInstallButton variant="footer" />
        </nav>

        {/* Verified Public Social Profiles (matching Organization.sameAs) */}
        <nav aria-label="Verified Public Social Profiles" className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-[var(--text-muted)]">
          <a href={sanitizeSafeHref(profile.socials.gravatarUrl) || 'https://gravatar.com/mrxshahin'} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--gold)]">
            Gravatar
          </a>
          <a href={sanitizeSafeHref(profile.socials.linkedinUrl) || 'https://www.linkedin.com/in/mrmahbubur'} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--gold)]">
            LinkedIn
          </a>
          <a href={sanitizeSafeHref(profile.socials.githubUrl) || 'https://github.com/mrmahbubur'} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--gold)]">
            GitHub
          </a>
          <a href={sanitizeSafeHref(profile.socials.xUrl) || 'https://x.com/Mrshahinx'} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--gold)]">
            X
          </a>
          <a href={sanitizeSafeHref(profile.socials.blueskyUrl) || 'https://bsky.app/profile/mrxshahin.bsky.social'} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--gold)]">
            Bluesky
          </a>
          <a href={sanitizeSafeHref(profile.socials.wordpressUrl) || 'https://mrxshahin.wordpress.com'} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--gold)]">
            WordPress
          </a>
          <a href="https://mrxshahin.blogspot.com/" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--gold)]">
            Blogger
          </a>
        </nav>

        <p className="text-xs text-[var(--text-muted)] pt-1">
          {backendPolicies?.copyrightText ||
            `© 2024–${new Date().getFullYear()} M R S · IT Support Professional & Web Manager`}
          {' · '}
          Last updated:{' '}
          <time dateTime={SITE_LAST_UPDATED_ISO}>{SITE_LAST_UPDATED_HUMAN}</time>
        </p>
        </div>
      </motion.footer>

      {/* Project Lightbox / Full Preview Modal */}
      {inspectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectedProject(null);
          }}
        >
          <div className="relative w-full max-w-2xl rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-panel)] overflow-hidden animate-scaleUp">
            <div className="flex items-center justify-between px-6 py-4 bg-[var(--bg-elevated)] border-b border-[var(--border)]">
              <div className="min-w-0 pr-4">
                <span className="text-[11px] font-mono text-[var(--gold)] block">
                  {inspectedProject.badge || inspectedProject.category || 'Verified Platform'}
                </span>
                <h3
                  id="project-lightbox-title"
                  className="text-lg font-heading font-bold text-[var(--text)] truncate"
                >
                  {cleanProjectTitle(inspectedProject.title)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedProject(null)}
                aria-label="Close project preview"
                className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--panel)] transition-colors cursor-pointer"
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
                className="rounded-xl overflow-hidden"
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    Platform Overview &amp; Architecture
                  </h4>
                  <span className="text-[11px] font-mono text-[var(--gold)] truncate">
                    {(() => {
                      try {
                        return new URL(sanitizeSafeHref(inspectedProject.link) || 'https://gravatar.com/mrxshahin').hostname.replace(/^www\./, '');
                      } catch {
                        return 'verified-platform';
                      }
                    })()}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {inspectedProject.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4 border-t border-[var(--border-subtle)]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSectionClick?.(inspectedProject.id)}
                    className="px-3.5 py-2 rounded-lg bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-xs font-medium text-[var(--gold)] transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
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
                      className="px-3.5 py-2 rounded-lg bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text)] hover:text-[var(--gold)] transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
                      <span>Ask Camellia AI</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(sanitizeSafeHref(inspectedProject.link) || 'https://gravatar.com/mrxshahin');
                      setCopiedProjectUrl(true);
                      setTimeout(() => setCopiedProjectUrl(false), 2000);
                    }}
                    className="px-3 py-2 rounded-lg bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--gold)] transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedProjectUrl ? <Check className="w-3.5 h-3.5 text-[var(--success-text)] shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
                    <span>{copiedProjectUrl ? 'Copied' : 'Copy URL'}</span>
                  </button>
                </div>

                <a
                  href={sanitizeSafeHref(inspectedProject.link) || 'https://gravatar.com/mrxshahin'}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-allow-navigation="true"
                  className="px-5 py-2 rounded-lg bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-xs font-semibold transition-colors flex items-center gap-2 ml-auto"
                >
                  <span>Visit Live Platform</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Site Policies & Compliance Modal */}
      <SitePoliciesModal
        isOpen={showPoliciesModal}
        onClose={() => setShowPoliciesModal(false)}
        defaultTab={activePolicyTab}
      />
    </div>
  );
};
