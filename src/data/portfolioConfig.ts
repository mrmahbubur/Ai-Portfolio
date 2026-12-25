export interface TrustBadgeItem {
  platform: string;
  metric: string;
  detail: string;
  href?: string;
}

export interface ExecutiveServiceItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  deliverables: string[];
  turnaround: string;
}

export interface SkillGroupWithLevels {
  category: string;
  items: Array<{
    name: string;
    level: 'Expert' | 'Proficient' | 'Working Knowledge';
  }>;
}

export interface TimelineMilestone {
  period: string;
  role: string;
  organization: string;
  summary: string;
  highlights: string[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  engagement: string;
  rating: string;
}

export interface GeneralFaqItem {
  question: string;
  answer: string;
}

export type LabUpdateCategory = 'Invention' | 'Update' | 'Release' | 'Experiment';
export type LabUpdateStatus = 'Live' | 'In progress' | 'Coming soon';

export interface LabUpdateEntry {
  id: string;
  title: string;
  date: string;
  category: LabUpdateCategory;
  status: LabUpdateStatus;
  description: string;
  imageUrl?: string;
  link?: string;
  featured?: boolean;
  createdAt: string;
  updatedAt?: string;
  isStarterFallback?: boolean;
}

export interface SiteSettingsData {
  yearsExperience: string;
  tasksCompleted: string;
  clientSatisfaction: string;
  responseTime: string;
  availabilityText: string;
  cvFilePath: string;
  cvFileName: string;
  cvFileSize: string;
  cvLastUpdated: string;
  updatedAt: string;
}

export const PORTFOLIO_OWNER = {
  fullName: 'Mahbubur Rahman Shahin',
  shortName: 'Shahin',
  brandName: 'M R S',
  headline: 'IT Support & Remote Administrative Professional',
  subheadline:
    'Dependable technical troubleshooting, structured Microsoft 365 document workflows, and live web operations across global time zones.',
  location: 'Global / Remote',
  timezone: 'Async Global Delivery',
  languagesSummary: 'English, Bengali, Hindi, Urdu',
  email: 'mr216873@gmail.com',
  phone: '+8809611056361',
  linkedinUrl: 'https://www.linkedin.com/in/mrmahbubur',
  githubUrl: 'https://github.com/mrmahbubur',
  calendlyUrl: 'https://calendly.com/mrxshahin',
  portfolioUrl: 'https://mrxshahin.ai.studio/',
  gravatarUrl: 'https://gravatar.com/mrxshahin',
  privacySummaryUrl: '/privacy',
  dataDeletionUrl: '/data-deletion',
} as const;

export const CV_VERIFICATION_MODE: 'face' | 'email' = 'face';

export const FEATURE_FLAGS = {
  cvRateLimitMinutes: 10,
  cvVerificationMode: CV_VERIFICATION_MODE,
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  yearsExperience: 'Since 2018',
  tasksCompleted: '7 Live Hubs',
  clientSatisfaction: 'Remote & Async',
  responseTime: 'Email & Calendly',
  availabilityText: 'Open for remote IT support, M365 documentation & web management',
  cvFilePath: 'cv/MRS-CV.pdf',
  cvFileName: 'MRS-CV.pdf',
  cvFileSize: '420 KB',
  cvLastUpdated: 'December 2026',
  updatedAt: '2026-12-24T00:00:00.000Z',
};

export const TRUST_STRIP_ITEMS: TrustBadgeItem[] = [
  {
    platform: 'WordPress & Tech Blog',
    metric: 'mrxshahin.blogspot.com',
    detail: 'Troubleshooting guides & solutions since 2018',
    href: 'https://mrxshahin.blogspot.com/',
  },
  {
    platform: 'X (Twitter)',
    metric: '@Mrshahinx',
    detail: 'Public updates & tech profile',
    href: 'https://x.com/Mrshahinx',
  },
  {
    platform: 'LinkedIn Profile',
    metric: '/in/mrmahbubur',
    detail: 'Professional profile & network',
    href: 'https://www.linkedin.com/in/mrmahbubur',
  },
  {
    platform: 'Bluesky',
    metric: '@mrxshahin.bsky.social',
    detail: 'Verified social identity',
    href: 'https://bsky.app/profile/mrxshahin.bsky.social',
  },
];

export const EXECUTIVE_SERVICES: ExecutiveServiceItem[] = [
  {
    id: 'svc-it-support',
    title: 'Remote IT Support & Diagnostics',
    category: 'Technical Support',
    summary:
      'Step-by-step troubleshooting for Windows systems, Android utilities, Wi-Fi connectivity drops, and sluggish browser profiles.',
    deliverables: [
      'Root-cause isolation & OS stability tuning',
      'DNS, adapter & browser profile cleanups',
      'Written remediation steps for zero repeat issues',
    ],
    turnaround: 'Same-day response',
  },
  {
    id: 'svc-docs-m365',
    title: 'Microsoft 365 & Document Engineering',
    category: 'Office Administration',
    summary:
      'Executive formatting, tabular Excel reconciliation, PowerPoint decks, and structured application packets prepared cleanly.',
    deliverables: [
      'Normalized Excel workbooks & clean formulas',
      'Print-ready PDF CVs, proposals & reports',
      'Template standardization for distributed teams',
    ],
    turnaround: '24–48 hour turnaround',
  },
  {
    id: 'svc-inbox-va',
    title: 'Email Correspondence & Inbox Admin',
    category: 'Remote Administration',
    summary:
      'Structured communication triage, calendar coordination, client onboarding messages, and responsive administrative follow-ups.',
    deliverables: [
      'Inbox prioritization & response templates',
      'Calendly & cross-timezone meeting coordination',
      'Clean escalation notes & weekly summaries',
    ],
    turnaround: 'Async daily coverage',
  },
  {
    id: 'svc-web-cms',
    title: 'Website & Content Operations',
    category: 'Web Management',
    summary:
      'Ongoing updates, SEO hygiene, link checks, and article publishing across WordPress, Blogger CMS, GitHub Pages, and web portals.',
    deliverables: [
      'WordPress & Blogger formatting & publishing',
      'Technical SEO metadata & broken-link audits',
      'Uptime verification across multi-site hubs',
    ],
    turnaround: 'Ongoing / per sprint',
  },
];

export const GROUPED_SKILLS: SkillGroupWithLevels[] = [
  {
    category: 'IT Support & Systems',
    items: [
      { name: 'Windows 10/11 Troubleshooting', level: 'Expert' },
      { name: 'Android & Mobile Diagnostics', level: 'Expert' },
      { name: 'Wi-Fi, DNS & Browser Recovery', level: 'Expert' },
      { name: 'Remote Desktop & Ticketing Triage', level: 'Proficient' },
    ],
  },
  {
    category: 'Microsoft 365 & Workspace',
    items: [
      { name: 'Microsoft Word & PDF Layout', level: 'Expert' },
      { name: 'Excel Formulas & Data Cleanup', level: 'Expert' },
      { name: 'PowerPoint Presentation Systems', level: 'Proficient' },
      { name: 'Google Workspace Administration', level: 'Expert' },
    ],
  },
  {
    category: 'Web & CMS Operations',
    items: [
      { name: 'WordPress & Blogger CMS', level: 'Expert' },
      { name: 'Technical SEO & Schema Hygiene', level: 'Proficient' },
      { name: 'GitHub Pages & Static Workflows', level: 'Proficient' },
      { name: 'Firebase Hosting & Firestore Rules', level: 'Working Knowledge' },
    ],
  },
  {
    category: 'Documentation & Research',
    items: [
      { name: 'SOPs & Troubleshooting Guides', level: 'Expert' },
      { name: 'Bilingual Comm (EN / BN / HI / UR)', level: 'Expert' },
      { name: 'Executive & Client Correspondence', level: 'Expert' },
      { name: 'AI Workflow Prompt Engineering', level: 'Proficient' },
    ],
  },
];

export const EXPERIENCE_TIMELINE: TimelineMilestone[] = [
  {
    period: '2023 — Present',
    role: 'Independent IT Support Specialist & Multi-Platform Web Manager',
    organization: 'M R S Digital Operations · Global Remote',
    summary:
      'Managing live web directories, streaming portals, storefront curation, and remote IT troubleshooting workflows.',
    highlights: [
      'Maintained web portals spanning GitHub Pages, WordPress, Blogger, and Firebase.',
      'Delivered Windows/M365 troubleshooting checklists and structured SOP documentation.',
    ],
  },
  {
    period: '2020 — 2023',
    role: 'Remote Administrative Specialist & Technical Documentation Writer',
    organization: 'Independent Remote Work · Async Delivery',
    summary:
      'Provided administrative workflow support, spreadsheet organization, inbox triage, and reproducible how-to tutorials.',
    highlights: [
      'Organized client document pipelines, application filings, and recurring reporting templates.',
      'Authored Windows, network diagnostics, and office productivity guides on M R S Tech Blog.',
    ],
  },
  {
    period: '2018 — 2020',
    role: 'IT Operations & Computer Applications Foundation',
    organization: '360-Hour Computer Applications Course',
    summary:
      'Completed intensive 360-hour hands-on computer application training while launching early troubleshooting guides and software directories.',
    highlights: [
      'Built strong command of Microsoft Office suites, OS maintenance, and structured digital literacy.',
      'Established early web portals and community documentation projects online.',
    ],
  },
];

export const TESTIMONIALS_LIST: TestimonialItem[] = [
  {
    id: 'std-1',
    quote:
      'Every troubleshooting session focuses on isolating the root cause first and leaving clear written steps you can reuse anytime.',
    author: 'Clear Documentation',
    role: 'IT Support & Technical Writing',
    engagement: 'Step-by-Step Handoff',
    rating: 'Standard 01',
  },
  {
    id: 'std-2',
    quote:
      'Scope, deliverables, timelines, and pricing are confirmed upfront by email before any work begins — no surprise fees or vague promises.',
    author: 'Transparent Scope',
    role: 'Remote Administration & Web Ops',
    engagement: 'Upfront Agreement',
    rating: 'Standard 02',
  },
  {
    id: 'std-3',
    quote:
      'Public pages minimize personal data exposure, credentials stay strictly private, and optional contact or CV verification records can be removed on request.',
    author: 'Privacy-First Delivery',
    role: 'Security & Data Hygiene',
    engagement: 'Responsible Handling',
    rating: 'Standard 03',
  },
];

export const GENERAL_FAQS: GeneralFaqItem[] = [
  {
    question: 'What hours and time zones does M R S work in?',
    answer:
      'Work is delivered remotely across global time zones with asynchronous email follow-ups and flexible scheduling overlap via Calendly.',
  },
  {
    question: 'Do I need a complex contract to book remote help?',
    answer:
      'No — engagements can be one-off fixed troubleshooting sessions, document cleanups, or lightweight monthly web maintenance agreed transparently by email.',
  },
  {
    question: 'Why does downloading the CV require quick face verification?',
    answer:
      'It confirms a real human visitor is requesting the file and stops automated scraping. You can use a quick live camera scan or upload a clear portrait photo—no social login is needed, and your verification capture can be deleted anytime.',
  },
  {
    question: 'Can M R S manage WordPress, Blogger, and custom web portals together?',
    answer:
      'Yes — all portfolio platforms listed here are actively maintained for uptime, metadata hygiene, content publishing, and responsive desktop/mobile layout.',
  },
];

export const STARTER_LAB_UPDATES: LabUpdateEntry[] = [
  {
    id: 'lab-persona-biometric-cv',
    title: 'Persona Automatic Biometric Pass & Layered Executive CV Engine',
    date: '2026-12-17',
    category: 'Release',
    status: 'Live',
    description:
      'Launched Persona Automatic hands-free oval alignment scanning, official Persona Inquiry verification support, and Layer-0 background watermarking positioned cleanly beneath all A4 PDF typography.',
    link: 'https://mrxshahin.ai.studio/',
    featured: true,
    createdAt: '2026-12-17T10:00:00.000Z',
    isStarterFallback: true,
  },
  {
    id: 'lab-real-gemini4-engine',
    title: 'Real Gemini 4 Multimodal Engine & Verified Portfolio Platform',
    date: '2026-12-11',
    category: 'Release',
    status: 'Live',
    description:
      'Upgraded live voice synthesis, semantic search, and CV delivery protection with authenticated access, dual-theme Navy & Gold typography polish, and resilient SMTP notifications.',
    link: 'https://mrxshahin.ai.studio/',
    featured: true,
    createdAt: '2026-12-11T10:00:00.000Z',
    isStarterFallback: true,
  },
  {
    id: 'lab-camellia-ai-concierge',
    title: 'Camellia AI Portfolio & Multilingual Voice Concierge v2',
    date: '2026-12-08',
    category: 'Invention',
    status: 'Live',
    description:
      'Upgraded interactive portfolio concierge featuring natural female Kore voice synthesis, route-synced SEO architecture, live Gravatar SSE, and verified CV delivery.',
    link: 'https://mrxshahin.ai.studio/',
    featured: true,
    createdAt: '2026-12-08T10:00:00.000Z',
    isStarterFallback: true,
  },
  {
    id: 'lab-iptv-streaming-hub',
    title: 'M R S Live TV & IPTV Cross-Device Portal',
    date: '2026-11-28',
    category: 'Release',
    status: 'Live',
    description:
      'Responsive live broadcast web experience engineered for low-latency channel discovery across desktop browsers and mobile Android clients.',
    link: 'https://shahin-iptv.ai.studio',
    featured: true,
    createdAt: '2026-11-28T09:30:00.000Z',
    isStarterFallback: true,
  },
  {
    id: 'lab-camellia-commerce',
    title: 'Camellia Shop Curated Affiliate & Commerce Directory',
    date: '2026-11-20',
    category: 'Update',
    status: 'Live',
    description:
      'Streamlined product discovery storefront featuring verified partner tagging and clean category indexing.',
    link: 'https://mrmahbubur.github.io/Camellia-Shop/',
    featured: false,
    createdAt: '2026-11-20T12:00:00.000Z',
    isStarterFallback: true,
  },
  {
    id: 'lab-services-desk',
    title: 'Remote IT Troubleshooting Playbook & Services Hub',
    date: '2026-11-12',
    category: 'Update',
    status: 'Live',
    description:
      'Consolidated Windows 11, Wi-Fi DNS diagnostics, and Microsoft 365 workflow checklists for faster client onboarding.',
    link: 'https://mrmahbubur.github.io/Admin/',
    featured: false,
    createdAt: '2026-11-12T08:00:00.000Z',
    isStarterFallback: true,
  },
  {
    id: 'lab-apps-directory',
    title: 'Android Utilities & Tested Apps Store Index',
    date: '2026-10-29',
    category: 'Release',
    status: 'In progress',
    description:
      'Curated repository of lightweight productivity APK utilities vetted for performance and compatibility.',
    link: 'https://mrmahbubur.github.io/APPS-STORE/',
    featured: false,
    createdAt: '2026-10-29T14:00:00.000Z',
    isStarterFallback: true,
  },
  {
    id: 'lab-private-cn-experiment',
    title: 'Private C N Encrypted Notes & Session Experiment',
    date: '2026-12-02',
    category: 'Experiment',
    status: 'In progress',
    description:
      'Researching zero-clutter ephemeral text handoffs for secure administrative coordinate sharing between remote teams.',
    link: 'https://mrs-pcn.ai.studio/',
    featured: false,
    createdAt: '2026-12-02T11:15:00.000Z',
    isStarterFallback: true,
  },
];
