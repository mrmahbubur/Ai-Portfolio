import { INITIAL_BIO_PROFILE } from '../data/defaultProfile.ts';
import { SPONSOR_AD_LINKS } from '../data/sponsors.ts';
import { Project } from '../types.ts';

export const DEFAULT_SITE_ORIGIN = 'https://ais-pre-kvr65sziiqaqoqlwvajinm-369506879239.asia-southeast1.run.app';
export const OG_IMAGE_PATH = '/og-social-card.png';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const SITE_OWNER_NAME = INITIAL_BIO_PROFILE.ownerName;
export const SITE_CONTACT_EMAIL = INITIAL_BIO_PROFILE.socials.email;
export const SITE_CONTACT_PHONE = INITIAL_BIO_PROFILE.socials.phone || '+8809611056361';
export const SITE_LAST_UPDATED_ISO = '2026-12-11';
export const SITE_LAST_UPDATED_HUMAN = 'December 11, 2026';

export const VERIFIED_SAME_AS_URLS: string[] = [
  INITIAL_BIO_PROFILE.socials.gravatarUrl,
  INITIAL_BIO_PROFILE.socials.linkedinUrl,
  INITIAL_BIO_PROFILE.socials.githubUrl,
  INITIAL_BIO_PROFILE.socials.xUrl,
  INITIAL_BIO_PROFILE.socials.blueskyUrl,
  INITIAL_BIO_PROFILE.socials.wordpressUrl,
  'https://mrxshahin.blogspot.com/',
  'https://mrmahbubur.github.io/Admin/',
].filter(Boolean);

export interface GuideArticle {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  directAnswer: string;
  audience: string;
  publishedDate: string;
  updatedDate: string;
  isTemplate: boolean;
  steps: Array<{ heading: string; detail: string }>;
  comparisonRows: Array<{ label: string; optionA: string; optionB: string }>;
  faqs: Array<{ question: string; answer: string }>;
  experiencePlaceholder: string;
  photoPlaceholder: string;
}

export const GUIDES_CATALOG: GuideArticle[] = [
  {
    slug: 'guide-template',
    title: 'Guide Template: How to Structure Technical Tutorials & Comparisons',
    metaTitle: 'Technical Guide Template – M R S Resources',
    metaDescription:
      'Reusable technical guide template with a direct answer summary, step-by-step instructions, comparison table, author bio, and FAQ.',
    directAnswer:
      'This reusable guide template demonstrates the exact layout used for M R S IT support tutorials, workflow walkthroughs, and software comparisons so every new article starts search-ready and structured for clear reading.',
    audience: 'Technical writers, IT support specialists, and website operators',
    publishedDate: '2026-12-06',
    updatedDate: SITE_LAST_UPDATED_ISO,
    isTemplate: true,
    steps: [
      {
        heading: '1. Lead with a direct 2–3 sentence answer',
        detail:
          'Summarize the exact symptom, root cause, and immediate resolution path in plain language within the first 60 words so readers and search snippets capture the fix immediately.',
      },
      {
        heading: '2. List prerequisites and affected systems',
        detail:
          'Specify exact operating systems (Windows 10/11, Android 12+), software builds (Microsoft 365, WordPress 6.x), and backup prerequisites before running configuration changes.',
      },
      {
        heading: '3. Document reproducible troubleshooting steps',
        detail:
          'Write numbered actions using exact menu names, command strings, and verification checks so both end-users and remote technicians can repeat the workflow reliably.',
      },
      {
        heading: '4. Record real ticket verification notes',
        detail:
          'Based on remote support sessions handled since 2018, pairing repeatable verification checks with clean screenshots prevents follow-up regressions after system restarts.',
      },
    ],
    comparisonRows: [
      {
        label: 'Scope',
        optionA: 'Quick-Start Checklist (Immediate Fix)',
        optionB: 'Standard Operating Procedure (SOP)',
      },
      {
        label: 'Setup Effort',
        optionA: '10–15 minutes to draft and verify',
        optionB: '30–45 minutes with full team handoff',
      },
      {
        label: 'Best Fit',
        optionA: 'Recurring Wi-Fi, browser & login glitches',
        optionB: 'Microsoft 365 & CMS publishing workflows',
      },
    ],
    faqs: [
      {
        question: 'Why start every technical guide with a direct 2–3 sentence summary?',
        answer:
          'Leading with a direct answer helps stressed users confirm they found the right fix in seconds while giving search engines clean structured context.',
      },
      {
        question: 'Can this documentation template be adapted for WordPress or Blogger?',
        answer:
          'Yes — every section maps cleanly to H2/H3 HTML headings, semantic tables, and expandable FAQ blocks in both WordPress and Blogger CMS.',
      },
    ],
    experiencePlaceholder:
      'Field experience (M R S, 2018–2026): Standardizing every remote troubleshooting ticket into a direct-summary guide cut repeat follow-up questions significantly across Windows and Microsoft 365 clients.',
    photoPlaceholder:
      'Reference workflow: Pair each numbered diagnostic command with an annotated settings screen showing the expected verified state.',
  },
  {
    slug: 'windows-wifi-troubleshooting-checklist',
    title: 'Remote Windows & Wi-Fi Troubleshooting Checklist',
    metaTitle: 'Windows & Wi-Fi Troubleshooting Checklist – M R S',
    metaDescription:
      'Step-by-step remote IT support checklist for diagnosing Windows software glitches, browser bottlenecks, and Wi-Fi connectivity drops.',
    directAnswer:
      'Reliable Windows and Wi-Fi troubleshooting begins by isolating whether an issue stems from the local adapter, DNS resolution, browser cache, or a system service conflict. Following a repeatable checklist resolves common remote support tickets without destructive resets.',
    audience: 'Remote workers, small business teams, and Windows PC users',
    publishedDate: '2026-12-06',
    updatedDate: SITE_LAST_UPDATED_ISO,
    isTemplate: false,
    steps: [
      {
        heading: '1. Verify physical link and network scope',
        detail:
          'Check whether connectivity drops affect one application, one workstation, or all devices sharing the router to narrow down local vs. ISP faults.',
      },
      {
        heading: '2. Inspect DNS and browser state',
        detail:
          'Test name resolution against direct connectivity and rule out corrupted browser profiles, stale extensions, or proxy overrides.',
      },
      {
        heading: '3. Review startup load and OS health',
        detail:
          'Audit high-overhead startup utilities, pending Windows updates, and background disk or memory contention before reinstalling software.',
      },
    ],
    comparisonRows: [
      {
        label: 'Issue Type',
        optionA: 'Browser / App Glitch',
        optionB: 'System-Wide Wi-Fi Drop',
      },
      {
        label: 'First Check',
        optionA: 'Safe profile & extension isolation',
        optionB: 'Adapter status, gateway ping & DNS check',
      },
      {
        label: 'Escalation Path',
        optionA: 'Clean app configuration or reinstall',
        optionB: 'Driver verification or router diagnostics',
      },
    ],
    faqs: [
      {
        question: 'Can Windows and Wi-Fi issues be diagnosed remotely?',
        answer:
          'Yes, as long as basic internet connectivity or guided step-by-step communication is available, adapter checks, browser cleanup, and configuration fixes can be handled remotely.',
      },
      {
        question: 'Where are long-form troubleshooting tutorials published?',
        answer:
          'Full ongoing guides and updates are published on M R S Tech Blog (mrxshahin.blogspot.com) and summarized within this Guides hub.',
      },
    ],
    experiencePlaceholder:
      'Field note (M R S Remote Support): In practice, over half of reported “Wi-Fi outages” trace back to stale DNS caches, power-saving adapter throttling, or proxy extensions rather than hardware failure.',
    photoPlaceholder:
      'Diagnostic verification: Confirm restored packet reachability and clean DNS resolution before closing the support session.',
  },
  {
    slug: 'microsoft-365-document-workflow-guide',
    title: 'Microsoft 365 & Document Workflow Organization Guide',
    metaTitle: 'Microsoft 365 Document Workflow Guide – M R S',
    metaDescription:
      'Practical framework for structuring Microsoft Word, Excel, PowerPoint, email templates, and remote administrative documentation cleanly.',
    directAnswer:
      'Consistent naming conventions, structured Word styles, and separated workbook raw data from summary views keep remote Microsoft 365 operations accurate across teams. Clean documentation reduces handoff friction and prevents version conflicts.',
    audience: 'Virtual assistants, remote administrators, and distributed operations teams',
    publishedDate: '2026-12-06',
    updatedDate: SITE_LAST_UPDATED_ISO,
    isTemplate: false,
    steps: [
      {
        heading: '1. Standardize file naming and folder hierarchy',
        detail:
          'Group operational assets by client, function, and ISO date so correspondence, reports, and application forms remain searchable without duplicate copies.',
      },
      {
        heading: '2. Separate styling from content in Word & PowerPoint',
        detail:
          'Use built-in heading styles and slide masters rather than manual font overrides so multi-page reports export cleanly to PDF.',
      },
      {
        heading: '3. Keep Excel source tables normalized',
        detail:
          'Maintain single-header tabular data in dedicated sheets and build summaries via formulas rather than merging cells inside data ranges.',
      },
    ],
    comparisonRows: [
      {
        label: 'Primary Tool',
        optionA: 'Microsoft Word',
        optionB: 'Microsoft Excel',
      },
      {
        label: 'Best Use Case',
        optionA: 'Formal correspondence, CVs, SOPs & guides',
        optionB: 'Structured tracking, reconciliation & logs',
      },
      {
        label: 'Key Standard',
        optionA: 'Consistent heading hierarchy & PDF export',
        optionB: 'Unmerged headers & validated columns',
      },
    ],
    faqs: [
      {
        question: 'What Microsoft 365 tasks does M R S support remotely?',
        answer:
          'M R S handles document formatting, Excel data organization, professional email correspondence, form preparation, and structured administrative documentation.',
      },
      {
        question: 'Can you help organize existing messy records or job applications?',
        answer:
          'Yes — reach out via mr216873@gmail.com or the Direct Contact page with your workflow scope.',
      },
    ],
    experiencePlaceholder:
      'Operational insight (360-Hour Certified MS Office Specialist): Separating normalized raw Excel tables from summary sheets eliminates broken formulas during recurring monthly reporting.',
    photoPlaceholder:
      'Recommended folder layout: Archive source records by ISO date and export finalized client deliverables to locked PDF format.',
  },
];

export const SITE_COUNTS = {
  platforms: INITIAL_BIO_PROFILE.projects.length,
  services: INITIAL_BIO_PROFILE.whatICanHelpWith.length,
  skillCategories: INITIAL_BIO_PROFILE.skillsList.length,
  capabilities: INITIAL_BIO_PROFILE.skillsList.reduce((acc, grp) => acc + grp.skills.length, 0),
  sponsors: SPONSOR_AD_LINKS.length,
  guides: GUIDES_CATALOG.length,
  publishedGuides: GUIDES_CATALOG.filter((g) => !g.isTemplate).length,
} as const;

export function getPlatformSlug(project: Project): string {
  const fromId = project.id
    .replace(/^proj-\d+-/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (fromId) return fromId;
  return project.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getPlatformBySlug(slug: string): Project | undefined {
  const normalized = slug.trim().toLowerCase();
  return INITIAL_BIO_PROFILE.projects.find((p) => getPlatformSlug(p) === normalized);
}

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  const normalized = slug.trim().toLowerCase();
  return GUIDES_CATALOG.find((g) => g.slug === normalized);
}

export interface SiteRouteMetadata {
  path: string;
  title: string;
  description: string;
  h1: string;
  pageType:
    | 'home'
    | 'about'
    | 'services'
    | 'platforms'
    | 'platform-detail'
    | 'guides'
    | 'guide-detail'
    | 'updates'
    | 'contact'
    | 'privacy'
    | 'terms'
    | 'data-deletion'
    | 'disclosure'
    | 'admin'
    | 'not-found';
  breadcrumbs: Array<{ name: string; path: string }>;
  lastUpdated: string;
  platform?: Project;
  guide?: GuideArticle;
}

export const STATIC_SITE_ROUTES: string[] = [
  '/',
  '/about',
  '/services',
  '/platforms',
  ...INITIAL_BIO_PROFILE.projects.map((p) => `/platforms/${getPlatformSlug(p)}`),
  '/updates',
  '/guides',
  ...GUIDES_CATALOG.map((g) => `/guides/${g.slug}`),
  '/contact',
  '/privacy',
  '/terms',
  '/data-deletion',
  '/disclosure',
];

function trimMetaDescription(raw: string): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= 160) return clean;
  return clean.slice(0, 157).replace(/\s+\S*$/, '') + '...';
}

function trimMetaTitle(raw: string): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= 60) return clean;
  return clean.slice(0, 57).replace(/\s+\S*$/, '') + '...';
}

export function normalizePathname(rawPath: string): string {
  const withoutQuery = (rawPath || '/').split('?')[0].split('#')[0];
  const collapsed = withoutQuery.replace(/\/{2,}/g, '/');
  if (collapsed.length > 1 && collapsed.endsWith('/')) {
    return collapsed.slice(0, -1);
  }
  return collapsed || '/';
}

export function resolveSiteRoute(rawPath: string, lastUpdatedIso: string = SITE_LAST_UPDATED_ISO): SiteRouteMetadata {
  const pathname = normalizePathname(rawPath);

  if (pathname === '/' || pathname === '/index.html') {
    return {
      path: '/',
      title: trimMetaTitle('M R S Portfolio – IT Support, Remote Admin & Web Hubs'),
      description: trimMetaDescription(
        `Explore M R S remote IT support, ${SITE_COUNTS.services} specialized services, ${SITE_COUNTS.platforms} live digital platforms, technical guides, and direct contact.`
      ),
      h1: 'M R S — Certified IT Support Professional & Web Manager',
      pageType: 'home',
      breadcrumbs: [{ name: 'Home', path: '/' }],
      lastUpdated: lastUpdatedIso,
    };
  }

  if (pathname === '/about') {
    return {
      path: '/about',
      title: trimMetaTitle('About M R S – Remote IT Support & Web Operations'),
      description: trimMetaDescription(
        `Learn who runs M R S Portfolio, how remote IT troubleshooting and Microsoft 365 operations work since 2018, and how to access the verified CV.`
      ),
      h1: 'About M R S — Remote IT Operations & Web Management',
      pageType: 'about',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
      ],
      lastUpdated: lastUpdatedIso,
    };
  }

  if (pathname === '/services') {
    return {
      path: '/services',
      title: trimMetaTitle('IT Support, Remote Admin & Web Services – M R S'),
      description: trimMetaDescription(
        `Review ${SITE_COUNTS.services} remote IT support, Microsoft 365 workflow, WordPress/Blogger management, and technical writing services offered by M R S.`
      ),
      h1: `Remote IT Support & Web Services (${SITE_COUNTS.services} Core Offerings)`,
      pageType: 'services',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Services', path: '/services' },
      ],
      lastUpdated: lastUpdatedIso,
    };
  }

  if (pathname === '/platforms') {
    return {
      path: '/platforms',
      title: trimMetaTitle(`All ${SITE_COUNTS.platforms} Live Digital Platforms – M R S`),
      description: trimMetaDescription(
        `Browse all ${SITE_COUNTS.platforms} verified live platforms by M R S across IT services, streaming media, apps, secure communications, e-commerce, and charity.`
      ),
      h1: `Verified Digital Platforms & Ventures (${SITE_COUNTS.platforms} Live Projects)`,
      pageType: 'platforms',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Platforms', path: '/platforms' },
      ],
      lastUpdated: lastUpdatedIso,
    };
  }

  if (pathname.startsWith('/platforms/') || pathname.startsWith('/projects/')) {
    const prefix = pathname.startsWith('/projects/') ? '/projects/' : '/platforms/';
    const slug = pathname.slice(prefix.length);
    const platform = getPlatformBySlug(slug);
    if (platform) {
      return {
        path: `${prefix}${slug}`,
        title: trimMetaTitle(`${platform.title} – ${platform.category} | M R S`),
        description: trimMetaDescription(
          `${platform.title} (${platform.category}): ${platform.description}`
        ),
        h1: `${platform.title} — ${platform.category}`,
        pageType: 'platform-detail',
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Platforms', path: '/platforms' },
          { name: platform.title, path: `${prefix}${slug}` },
        ],
        lastUpdated: lastUpdatedIso,
        platform,
      };
    }
  }

  if (pathname === '/updates' || pathname === '/lab') {
    return {
      path: '/updates',
      title: trimMetaTitle('Lab: New Inventions & Updates – M R S'),
      description: trimMetaDescription(
        'Track new software inventions, digital platform releases, workflow tools, and active experiments built by Mahbubur Rahman Shahin (M R S).'
      ),
      h1: 'Lab: New Inventions & Updates',
      pageType: 'updates',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Lab Updates', path: '/updates' },
      ],
      lastUpdated: lastUpdatedIso,
    };
  }

  if (pathname === '/guides') {
    return {
      path: '/guides',
      title: trimMetaTitle('IT Support Guides & Resources Library – M R S'),
      description: trimMetaDescription(
        `Read ${SITE_COUNTS.guides} structured IT troubleshooting checklists, Microsoft 365 workflow guides, and our reusable technical tutorial template.`
      ),
      h1: `Technical Guides & Troubleshooting Resources (${SITE_COUNTS.guides} Guides)`,
      pageType: 'guides',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
      ],
      lastUpdated: lastUpdatedIso,
    };
  }

  if (pathname.startsWith('/guides/')) {
    const slug = pathname.slice('/guides/'.length);
    const guide = getGuideBySlug(slug);
    if (guide) {
      return {
        path: `/guides/${slug}`,
        title: trimMetaTitle(guide.metaTitle),
        description: trimMetaDescription(guide.metaDescription),
        h1: guide.title,
        pageType: 'guide-detail',
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Guides', path: '/guides' },
          { name: guide.title, path: `/guides/${slug}` },
        ],
        lastUpdated: guide.updatedDate,
        guide,
      };
    }
  }

  if (pathname === '/contact') {
    return {
      path: '/contact',
      title: trimMetaTitle('Contact M R S – Direct Email & Consultation'),
      description: trimMetaDescription(
        `Contact M R S directly via ${SITE_CONTACT_EMAIL}, schedule a consultation on Calendly, or submit a remote IT support or web project inquiry.`
      ),
      h1: 'Contact M R S — Direct Email & Consultation Desk',
      pageType: 'contact',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Contact', path: '/contact' },
      ],
      lastUpdated: lastUpdatedIso,
    };
  }

  if (pathname === '/privacy') {
    return {
      path: '/privacy',
      title: trimMetaTitle('Privacy Policy – M R S Portfolio & Concierge'),
      description: trimMetaDescription(
        `Plain-language Privacy Policy detailing how M R S handles contact inquiries, newsletter opt-ins, optional CV verification, and site analytics.`
      ),
      h1: 'Privacy Policy — Data Protection & Transparency',
      pageType: 'privacy',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Privacy Policy', path: '/privacy' },
      ],
      lastUpdated: lastUpdatedIso,
    };
  }

  if (pathname === '/terms') {
    return {
      path: '/terms',
      title: trimMetaTitle('Terms of Service – M R S Portfolio & Services'),
      description: trimMetaDescription(
        `Official Terms of Service governing remote IT support engagement, free public portfolio usage, and credential protection standards.`
      ),
      h1: 'Terms of Service & Engagement Standards',
      pageType: 'terms',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Terms of Service', path: '/terms' },
      ],
      lastUpdated: lastUpdatedIso,
    };
  }

  if (pathname === '/data-deletion') {
    return {
      path: '/data-deletion',
      title: trimMetaTitle('Data Deletion Instructions – M R S Portfolio'),
      description: trimMetaDescription(
        'Review biometric Face Verification pass handling and permanently clear your verification token or stored visitor records.'
      ),
      h1: 'User Data Deletion Instructions',
      pageType: 'data-deletion',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Data Deletion', path: '/data-deletion' },
      ],
      lastUpdated: lastUpdatedIso,
    };
  }

  if (pathname === '/disclosure') {
    return {
      path: '/disclosure',
      title: trimMetaTitle('Advertising & Partner Disclosure – M R S'),
      description: trimMetaDescription(
        `Transparent disclosure covering ${SITE_COUNTS.sponsors} sponsored partner links, Monetag verification, and rel="sponsored noopener" practices on M R S Portfolio.`
      ),
      h1: `Advertising & Sponsored Partner Disclosure (${SITE_COUNTS.sponsors} Partners)`,
      pageType: 'disclosure',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Partner Disclosure', path: '/disclosure' },
      ],
      lastUpdated: lastUpdatedIso,
    };
  }

  if (pathname === '/admin') {
    return {
      path: '/admin',
      title: trimMetaTitle('Page Not Found – M R S Portfolio & Concierge'),
      description: trimMetaDescription(
        'The requested route was not found on M R S Portfolio. Explore our IT support services, live digital platforms, and contact page.'
      ),
      h1: 'Page Not Found — Explore M R S Portfolio',
      pageType: 'admin',
      breadcrumbs: [{ name: 'Home', path: '/' }],
      lastUpdated: lastUpdatedIso,
    };
  }

  return {
    path: pathname,
    title: trimMetaTitle('Page Not Found – M R S Portfolio & Concierge'),
    description: trimMetaDescription(
      'The requested route was not found on M R S Portfolio. Explore our IT support services, live digital platforms, technical guides, and contact page.'
    ),
    h1: 'Page Not Found — Explore M R S Portfolio',
    pageType: 'not-found',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Directory', path: '/platforms' },
    ],
    lastUpdated: lastUpdatedIso,
  };
}
