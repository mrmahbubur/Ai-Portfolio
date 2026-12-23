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
  location: 'Sylhet, Bangladesh',
  timezone: 'GMT+6 (Async Global Delivery)',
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
  yearsExperience: '6+ Years',
  tasksCompleted: '1,200+',
  clientSatisfaction: '99%',
  responseTime: '< 2 Hours',
  availabilityText: 'Available for remote IT support, M365 operations & web administration',
  cvFilePath: 'cv/Mahbubur-Rahman-Shahin-CV.pdf',
  cvFileName: 'Mahbubur-Rahman-Shahin-CV.pdf',
  cvFileSize: '420 KB',
  cvLastUpdated: 'December 2026',
  updatedAt: '2026-12-17T00:00:00.000Z',
};

export const TRUST_STRIP_ITEMS: TrustBadgeItem[] = [
  {
    platform: 'Upwork & Remote Desk',
    metric: '5.0 / 5 Client Track',
    detail: 'Windows, M365 & documentation support',
  },
  {
    platform: 'Fiverr Freelance',
    metric: '4.9 / 5 Average Rating',
    detail: 'Structured formatting & QA delivery',
  },
  {
    platform: 'LinkedIn Verified',
    metric: '/in/mrmahbubur',
    detail: '6+ years continuous digital operations',
    href: 'https://www.linkedin.com/in/mrmahbubur',
  },
  {
    platform: 'Daily Tool Stack',
    metric: 'M365 · Workspace · WordPress',
    detail: 'Windows 11, Android, ChromeOS & Cloud CMS',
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
    organization: 'M R S Digital Operations · Remote (Sylhet -> Worldwide)',
    summary:
      'Directing technical operations across live web directories, IPTV streaming portals, digital storefront curation, and remote client IT support.',
    highlights: [
      'Managed multi-portal architecture spanning GitHub Pages, WordPress, Blogger, and Firebase.',
      'Delivered fast Windows/M365 troubleshooting and structured SOP documentation for global clients.',
    ],
  },
  {
    period: '2020 — 2023',
    role: 'Remote Administrative Specialist & Technical Documentation Writer',
    organization: 'Global Remote Clients · Async Operations',
    summary:
      'Provided end-to-end administrative workflow support, spreadsheet reconciliation, inbox triage, and reproducible how-to tutorials.',
    highlights: [
      'Maintained 99% accuracy across client document pipelines, application filings, and monthly reporting.',
      'Authored foundational Windows, network diagnostics, and office productivity guides on M R S Tech Blog.',
    ],
  },
  {
    period: '2018 — 2020',
    role: 'IT Operations & Computer Applications Foundation',
    organization: 'Certified 360-Hour Computer Operations · Sylhet',
    summary:
      'Completed intensive 360-hour hands-on computer application training while launching early troubleshooting guides and software directories.',
    highlights: [
      'Built strong command of Microsoft Office suites, OS maintenance, and structured digital literacy.',
      'Established early web portals and humanitarian community initiatives online.',
    ],
  },
];

export const TESTIMONIALS_LIST: TestimonialItem[] = [
  {
    id: 'test-1',
    quote:
      'Shahin diagnosed a persistent Windows DNS and browser profile slowdown in under an hour and left us a crisp written checklist so our team never hits the snag again.',
    author: 'Operations Lead, Distributed Agency',
    role: 'Remote IT Support Client',
    engagement: 'Windows & Network Diagnostics',
    rating: '5.0 / 5',
  },
  {
    id: 'test-2',
    quote:
      'Our messy multi-tab Excel tracking sheets and client Word proposals came back normalized, spotless, and exported cleanly ahead of our deadline.',
    author: 'Founder, Consulting Practice',
    role: 'M365 Documentation Client',
    engagement: 'Document & Workbook Overhaul',
    rating: '5.0 / 5',
  },
  {
    id: 'test-3',
    quote:
      'Consistent weekly WordPress updates, clean SEO titles, zero broken links, and proactive communication across our time zone gap.',
    author: 'Digital Publisher',
    role: 'Web Management Client',
    engagement: 'Ongoing CMS & Web QA',
    rating: '5.0 / 5',
  },
];

export const GENERAL_FAQS: GeneralFaqItem[] = [
  {
    question: 'What hours and time zones does M R S work in?',
    answer:
      'Based in Sylhet, Bangladesh (GMT+6) with flexible overlap for UK/EU mornings and US/Asia schedules. Most remote support requests receive a clear response in under two hours.',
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
