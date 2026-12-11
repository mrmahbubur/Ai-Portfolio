import { getAllSubscribers, cleanSiteUrl, FEATURED_PLATFORM_URL } from './subscribers';
import { escapeCdata, escapeHtml, safeEmailHref, safeMailtoHref } from './emailSanitizer.ts';
import {
  GUIDES_CATALOG,
  OG_IMAGE_PATH,
  SITE_CONTACT_EMAIL,
  SITE_CONTACT_PHONE,
  SITE_COUNTS,
  SITE_LAST_UPDATED_ISO,
  STATIC_SITE_ROUTES,
  VERIFIED_SAME_AS_URLS,
  getPlatformSlug,
} from '../seo/siteCatalog.ts';
import { INITIAL_BIO_PROFILE } from '../data/defaultProfile.ts';

export interface SocialSharePack {
  platform: 'linkedin' | 'x' | 'whatsapp' | 'telegram' | 'facebook' | 'reddit' | 'email';
  name: string;
  shareUrl: string;
  suggestedText: string;
  iconHint: string;
}

export interface ReferralStat {
  source: string;
  hits: number;
  lastHitAt: string;
}

// In-memory promotional tracking
const referralStats = new Map<string, { hits: number; lastHitAt: string }>();

export function trackReferral(source?: string): void {
  const cleanSource = (source || 'direct').trim().toLowerCase().slice(0, 50);
  const current = referralStats.get(cleanSource) || { hits: 0, lastHitAt: new Date().toISOString() };
  current.hits += 1;
  current.lastHitAt = new Date().toISOString();
  referralStats.set(cleanSource, current);
}

export function getReferralStats(): ReferralStat[] {
  const list: ReferralStat[] = [];
  for (const [source, stat] of referralStats.entries()) {
    list.push({ source, hits: stat.hits, lastHitAt: stat.lastHitAt });
  }
  return list.sort((a, b) => b.hits - a.hits);
}

// Pre-packaged viral self-promotional copy tailored for M R S
export function generateSocialSharePacks(siteUrl?: string, projectTitle?: string): SocialSharePack[] {
  const targetUrl = cleanSiteUrl(siteUrl);
  const hubUrl = FEATURED_PLATFORM_URL;

  const defaultTitle = projectTitle 
    ? `Explore "${projectTitle}" on M R S's Verified Portfolio`
    : `M R S • Certified IT Support Professional & Web Manager`;

  const linkedinText = projectTitle
    ? `I recommend checking out "${projectTitle}" by M R S — Certified IT Support Professional and Web Manager. Explore live platforms and remote solutions here: ${targetUrl}`
    : `Explore the verified interactive portfolio and AI voice concierge of M R S — Certified IT Support Professional & Web Manager. Specializing in remote systems administration, MS 365, document systems, and full-stack web platforms: ${targetUrl}`;

  const xText = projectTitle
    ? `Check out "${projectTitle}" on the interactive portfolio of M R S (@Mrshahinx) — Certified IT Support & Web Manager. #ITSupport #TechPortfolio #RemoteAdmin ${targetUrl}`
    : `Explore the interactive AI-powered portfolio of M R S (@Mrshahinx) — Certified IT Support Professional & Web Manager. 24/7 Voice Concierge, verified credentials & live platforms: ${targetUrl} #ITSupport #RemoteAdmin #WebManager`;

  const chatText = projectTitle
    ? `Take a look at "${projectTitle}" by M R S (Certified IT Support Professional & Web Manager): ${targetUrl}`
    : `Check out M R S's interactive portfolio with 24/7 AI Voice Concierge & verified credentials (IT Support, Remote Systems & Web Management): ${targetUrl}`;

  const emailSubjectText = 'M R S — Certified IT Support Professional & Web Manager';
  const emailBodyText =
    `Hello,\n\nI wanted to share M R S's interactive portfolio and AI concierge: ${targetUrl}\n\n` +
    `M R S is a Certified IT Support Professional and Web Manager specializing in remote administration, MS Office document systems, and digital platforms.\n\n` +
    `Featured Hub: ${hubUrl}\nContact: mr216873@gmail.com`;

  return [
    {
      platform: 'linkedin',
      name: 'LinkedIn',
      shareUrl: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(targetUrl)}`,
      suggestedText: linkedinText,
      iconHint: 'linkedin',
    },
    {
      platform: 'x',
      name: 'X (Twitter)',
      shareUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(xText)}`,
      suggestedText: xText,
      iconHint: 'twitter',
    },
    {
      platform: 'whatsapp',
      name: 'WhatsApp',
      shareUrl: `https://api.whatsapp.com/send?text=${encodeURIComponent(chatText)}`,
      suggestedText: chatText,
      iconHint: 'whatsapp',
    },
    {
      platform: 'telegram',
      name: 'Telegram',
      shareUrl: `https://t.me/share/url?url=${encodeURIComponent(targetUrl)}&text=${encodeURIComponent(chatText)}`,
      suggestedText: chatText,
      iconHint: 'telegram',
    },
    {
      platform: 'facebook',
      name: 'Facebook',
      shareUrl: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(targetUrl)}`,
      suggestedText: defaultTitle,
      iconHint: 'facebook',
    },
    {
      platform: 'email',
      name: 'Email Referral',
      shareUrl: safeMailtoHref('', {
        allowEmptyRecipient: true,
        subject: emailSubjectText,
        body: emailBodyText,
      }),
      suggestedText: emailBodyText,
      iconHint: 'mail',
    },
  ];
}

// Generate valid RSS 2.0 Syndication Feed for automated content distributors and aggregators
export function generateRssFeed(siteUrl?: string): string {
  const targetUrl = cleanSiteUrl(siteUrl);
  const pubDate = new Date().toUTCString();

  const cleanBase = targetUrl.replace(/\/+$/, '');
  const guideItems = GUIDES_CATALOG.map((guide) => ({
    title: guide.title,
    link: `${cleanBase}/guides/${guide.slug}`,
    guid: `${cleanBase}/guides/${guide.slug}`,
    description: guide.directAnswer,
    category: guide.isTemplate ? 'Guide Template' : 'Technical Guides',
    pubDate: new Date(`${guide.publishedDate}T08:00:00Z`).toUTCString(),
  }));

  const platformItems = INITIAL_BIO_PROFILE.projects.map((proj) => {
    const slug = getPlatformSlug(proj);
    return {
      title: `${proj.title} — ${proj.category}`,
      link: `${cleanBase}/platforms/${slug}`,
      guid: `${cleanBase}/platforms/${slug}`,
      description: proj.description,
      category: proj.category,
      pubDate: new Date(`${SITE_LAST_UPDATED_ISO}T08:00:00Z`).toUTCString(),
    };
  });

  const items = [
    ...guideItems,
    ...platformItems,
    {
      title: 'About M R S & Verified Professional Credentials',
      link: `${cleanBase}/about`,
      guid: `${cleanBase}/about`,
      description: 'Official 360-Hour Certified Computer Specialist & MS Office Professional credentials and IT Support CV.',
      category: 'Credentials',
      pubDate,
    },
  ];

  const safeTargetXmlUrl = escapeHtml(safeEmailHref(targetUrl));
  const itemsXml = items.map((it) => {
    const safeItemLink = escapeHtml(safeEmailHref(it.link, targetUrl));
    const safeItemGuid = escapeHtml(it.guid);
    return `
    <item>
      <title><![CDATA[${escapeCdata(it.title)}]]></title>
      <link>${safeItemLink}</link>
      <guid isPermaLink="false">${safeItemGuid}</guid>
      <description><![CDATA[${escapeCdata(it.description)}]]></description>
      <category><![CDATA[${escapeCdata(it.category)}]]></category>
      <pubDate>${escapeHtml(it.pubDate)}</pubDate>
      <author>mr216873@gmail.com (M R S)</author>
    </item>`;
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>M R S • Certified IT Support Professional &amp; Web Manager</title>
    <link>${safeTargetXmlUrl}</link>
    <description>Official updates, verified IT support solutions, tech blog guides, and digital platforms by M R S.</description>
    <language>en-us</language>
    <lastBuildDate>${escapeHtml(pubDate)}</lastBuildDate>
    <atom:link href="${safeTargetXmlUrl}/rss.xml" rel="self" type="application/rss+xml"/>
    <managingEditor>mr216873@gmail.com (M R S)</managingEditor>
    <webMaster>mr216873@gmail.com (M R S)</webMaster>
    ${itemsXml}
  </channel>
</rss>`;
}

// Generate valid Sitemap XML for Google, Bing, and AI Search Bots (real paths, per-guide lastmod, image annotations)
export function generateSitemapXml(siteUrl?: string): string {
  const baseTargetUrl = safeEmailHref(cleanSiteUrl(siteUrl)).replace(/\/+$/, '');
  const socialImageUrl = `${baseTargetUrl}${OG_IMAGE_PATH}`;
  const guideUpdatedMap = new Map(GUIDES_CATALOG.map((g) => [`/guides/${g.slug}`, g.updatedDate]));
  const imageFeaturedRoutes = new Set(['/', '/about', '/services', '/platforms', '/guides']);

  const pages = STATIC_SITE_ROUTES.map((routePath) => {
    const loc = routePath === '/' ? `${baseTargetUrl}/` : `${baseTargetUrl}${routePath}`;
    const lastmod = guideUpdatedMap.get(routePath) || SITE_LAST_UPDATED_ISO;
    let priority = '0.7';
    let changefreq = 'monthly';
    if (routePath === '/') {
      priority = '1.0';
      changefreq = 'daily';
    } else if (routePath === '/services' || routePath === '/platforms' || routePath === '/updates' || routePath === '/guides') {
      priority = '0.9';
      changefreq = 'weekly';
    } else if (routePath.startsWith('/platforms/') || routePath.startsWith('/guides/') || routePath === '/about' || routePath === '/contact') {
      priority = '0.8';
      changefreq = 'weekly';
    } else if (routePath === '/privacy' || routePath === '/terms' || routePath === '/data-deletion' || routePath === '/disclosure') {
      priority = '0.5';
      changefreq = 'monthly';
    }
    return {
      loc,
      lastmod,
      priority,
      changefreq,
      includeImage: imageFeaturedRoutes.has(routePath),
    };
  });

  const urlsXml = pages.map((p) => `
  <url>
    <loc>${escapeHtml(p.loc)}</loc>
    <lastmod>${escapeHtml(p.lastmod)}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>${
      p.includeImage
        ? `
    <image:image>
      <image:loc>${escapeHtml(socialImageUrl)}</image:loc>
      <image:title>${escapeHtml('M R S Portfolio & Concierge — Certified IT Support Professional & Web Manager')}</image:title>
    </image:image>`
        : ''
    }
  </url>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  ${urlsXml}
</urlset>`;
}

// Generate standard robots.txt explicitly allowing major search and AI crawlers and pointing to sitemap & RSS
export function generateRobotsTxt(siteUrl?: string): string {
  const targetUrl = cleanSiteUrl(siteUrl).replace(/\/+$/, '');
  return `User-agent: Googlebot
Allow: /
Disallow: /api/

User-agent: Bingbot
Allow: /
Disallow: /api/

User-agent: OAI-SearchBot
Allow: /
Disallow: /api/

User-agent: PerplexityBot
Allow: /
Disallow: /api/

User-agent: ClaudeBot
Allow: /
Disallow: /api/

User-agent: *
Allow: /
Disallow: /api/
Disallow: /health
Disallow: /ready

# AI Context: ${targetUrl}/llms.txt
Sitemap: ${targetUrl}/sitemap.xml
Sitemap: ${targetUrl}/rss.xml
`;
}

// Generate concise llms.txt directory for AI Search Engines & LLM Answer Crawlers
export function generateLlmsTxt(siteUrl?: string): string {
  const base = cleanSiteUrl(siteUrl).replace(/\/+$/, '');
  const servicesList = (INITIAL_BIO_PROFILE.whatICanHelpWith || []).map((s) => `- ${s}`).join('\n');
  const platformsList = INITIAL_BIO_PROFILE.projects
    .map((p) => `- [${p.title} (${p.category})](${base}/platforms/${getPlatformSlug(p)}): ${p.description}`)
    .join('\n');
  const guidesList = GUIDES_CATALOG
    .map((g) => `- [${g.title}](${base}/guides/${g.slug}): ${g.metaDescription}`)
    .join('\n');
  const profilesList = VERIFIED_SAME_AS_URLS.map((u) => `- ${u}`).join('\n');

  return `# M R S Portfolio & Concierge

> Verified digital portfolio, remote IT support hub, technical guides library, and platform showcase for M R S — Certified Computer Specialist (360-Hour Program), MS Office Professional, and Web Manager active since 2018.

## Core Pages
- [Home](${base}/): Interactive overview, IT support capabilities, and featured hubs.
- [About M R S](${base}/about): Credentials, certification background, and verified CV access.
- [Services (${SITE_COUNTS.services})](${base}/services): Remote IT troubleshooting, Microsoft 365, document workflows, and web management.
- [Digital Platforms (${SITE_COUNTS.platforms})](${base}/platforms): Complete showcase of live web hubs, Android utilities, streaming platforms, e-commerce, and charity initiatives.
- [Lab: New Inventions & Updates](${base}/updates): Track new software inventions, platform releases, workflow tools, and active experiments by M R S.
- [Technical Guides (${SITE_COUNTS.guides})](${base}/guides): Step-by-step IT checklists, workflow standards, and documentation templates.
- [Contact](${base}/contact): Direct email (${SITE_CONTACT_EMAIL}), phone (${SITE_CONTACT_PHONE}), and Calendly consultation booking.

## Remote Services
${servicesList}

## Verified Digital Platforms
${platformsList}

## Technical Guides
${guidesList}

## Trust, Legal & Feeds
- [Privacy Policy](${base}/privacy)
- [Terms of Service](${base}/terms)
- [User Data Deletion](${base}/data-deletion)
- [Advertising & Partner Disclosure](${base}/disclosure)
- [XML Sitemap](${base}/sitemap.xml)
- [RSS 2.0 Feed](${base}/rss.xml)

## Verified External Profiles
${profilesList}
`;
}

// Generate comprehensive promotional digest email for all subscribers
export function generatePromotionalDigestEmail(siteUrl?: string): { subject: string; text: string; html: string } {
  const targetUrl = safeEmailHref(cleanSiteUrl(siteUrl));
  const hubUrl = safeEmailHref(FEATURED_PLATFORM_URL);
  const safeTargetUrl = escapeHtml(targetUrl);
  const safeHubUrl = escapeHtml(hubUrl);
  const subject = `⭐ Platform Showcase: M R S Verified IT Support & Digital Ecosystem`;

  const text = 
`Hello,

I am Camellia, speaking on behalf of M R S (M R S Assistant) — Certified IT Support Professional and Web Manager.

Here is our official platform showcase briefing highlighting M R S's live systems and verified service capabilities:

1. CLOUD — Remote Systems Administration & Verified Web Hub
   Central showcase for M R S's work, IT administration, and digital projects.
   Direct: https://mrmahbubur.github.io/Admin/

2. BLOGGER — Technical Blog & Troubleshooting Guides
   Practical solutions for Windows, Android, WiFi, and browser configuration.
   Direct: https://mrxshahin.blogspot.com/

3. IPTV WEB — Live Streaming Media Platform
   10,000+ international live channels across Sports, News, and Cinema.
   Direct: https://shahin-iptv.ai.studio

4. DIRECT ANDROID APK — High-Definition IPTV Player
   Direct download package for Smart TVs, boxes, and mobile devices.
   Direct: https://www.upload-apk.com/en/0Jr71hMVlsFwN9Y%20

5. EXECUTIVE IT CREDENTIALS & CV
   360-Hour Certified Computer Specialist & MS Office Professional.
   Verified download available with interactive biometric check on this site.

EXPLORE ON THIS SITE:
${targetUrl}

FEATURED PLATFORM & PROJECTS HUB:
${hubUrl}

DIRECT CONTACT & INQUIRIES:
mr216873@gmail.com | +8809611056361

Warm regards,
Camellia — M R S Assistant
Personal Concierge for M R S (Certified IT Support Professional)`;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${escapeHtml(subject)}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #09090B; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #FAFAFA;">
      <div style="max-width: 600px; margin: 24px auto; background: #16181E; border: 1px solid rgba(96, 165, 250, 0.35); border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(90deg, #60A5FA 0%, #93C5FD 50%, #2563EB 100%); height: 4px;"></div>
        <div style="padding: 24px 30px; border-bottom: 1px solid #272B38;">
          <div style="font-family: ui-monospace, monospace; font-size: 11px; font-weight: 700; color: #60A5FA; text-transform: uppercase; letter-spacing: 0.12em;">
            EXECUTIVE SHOWCASE BRIEFING
          </div>
          <h1 style="margin: 6px 0 0 0; font-size: 22px; color: #FFFFFF; font-family: Georgia, serif;">
            M R S Digital Ecosystem &amp; Verified Platforms
          </h1>
        </div>

        <div style="padding: 24px 30px;">
          <p style="margin: 0 0 16px 0; font-size: 14px; color: #D4D4D8; line-height: 1.6;">
            I am <strong>Camellia</strong>, M R S Assistant, delivering our curated platform briefing. Below are M R S’s active verified platforms and services:
          </p>

          <div style="background: #111216; border: 1px solid #272B38; border-radius: 10px; padding: 14px 18px; margin-bottom: 14px;">
            <div style="font-size: 11px; font-family: ui-monospace, monospace; color: #60A5FA; font-weight: 700; text-transform: uppercase;">1. Central Web Hub</div>
            <div style="font-size: 14px; font-weight: 700; color: #FFFFFF; margin: 2px 0 4px 0;">Cloud (mrmahbubur.github.io/Admin)</div>
            <div style="font-size: 12px; color: #A1A1AA;">Web Manager, IT support expert, certified troubleshooter, and blogger since 2018.</div>
          </div>

          <div style="background: #111216; border: 1px solid #272B38; border-radius: 10px; padding: 14px 18px; margin-bottom: 14px;">
            <div style="font-size: 11px; font-family: ui-monospace, monospace; color: #60A5FA; font-weight: 700; text-transform: uppercase;">2. Tech Blog</div>
            <div style="font-size: 14px; font-weight: 700; color: #FFFFFF; margin: 2px 0 4px 0;">Blogger (mrxshahin.blogspot.com)</div>
            <div style="font-size: 12px; color: #A1A1AA;">Practical fixes and step-by-step guides for everyday Windows, Android, and WiFi issues.</div>
          </div>

          <div style="background: #111216; border: 1px solid #272B38; border-radius: 10px; padding: 14px 18px; margin-bottom: 14px;">
            <div style="font-size: 11px; font-family: ui-monospace, monospace; color: #60A5FA; font-weight: 700; text-transform: uppercase;">3. Live Media Platform</div>
            <div style="font-size: 14px; font-weight: 700; color: #FFFFFF; margin: 2px 0 4px 0;">IPTV WEB (shahin-iptv.ai.studio)</div>
            <div style="font-size: 12px; color: #A1A1AA;">High-definition live streaming with 10,000+ international sports, news, and cinema channels.</div>
          </div>

          <div style="text-align: center; margin-top: 24px;">
            <a href="${safeTargetUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background: linear-gradient(135deg, #60A5FA 0%, #2563EB 100%); color: #060912; font-weight: 800; font-size: 13px; font-family: ui-monospace, monospace; text-transform: uppercase; padding: 12px 28px; border-radius: 8px; text-decoration: none;">
              Launch Interactive Portfolio ↗
            </a>
          </div>
        </div>

        <div style="background: #09090B; border-top: 1px solid #272B38; padding: 16px 30px; text-align: center; font-size: 11px; color: #71717A;">
          Direct Email: <a href="${escapeHtml(safeMailtoHref('mr216873@gmail.com'))}" style="color: #60A5FA; text-decoration: none;">mr216873@gmail.com</a> • Hub: <a href="${safeHubUrl}" style="color: #A1A1AA; text-decoration: none;">${safeHubUrl}</a>
        </div>
      </div>
    </body>
    </html>
  `;

  return { subject, text, html };
}
