import { INITIAL_BIO_PROFILE } from '../data/defaultProfile.ts';
import { SPONSOR_AD_LINKS } from '../data/sponsors.ts';
import {
  DEFAULT_SITE_ORIGIN,
  GUIDES_CATALOG,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_PATH,
  OG_IMAGE_WIDTH,
  SITE_CONTACT_EMAIL,
  SITE_CONTACT_PHONE,
  SITE_COUNTS,
  SITE_OWNER_NAME,
  SiteRouteMetadata,
  VERIFIED_SAME_AS_URLS,
  getPlatformSlug,
  resolveSiteRoute,
} from './siteCatalog.ts';

function escapeAttr(val: string): string {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonLd(val: unknown): string {
  return JSON.stringify(val, null, 2).replace(/<\//g, '<\\/');
}

function absUrl(origin: string, path: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanOrigin}${cleanPath}`;
}

export function buildStructuredDataGraph(meta: SiteRouteMetadata, origin: string): Record<string, unknown> {
  const siteRoot = absUrl(origin, '/');
  const pageUrl = absUrl(origin, meta.path);
  const socialImageUrl = absUrl(origin, OG_IMAGE_PATH);

  const organizationNode = {
    '@type': 'Organization',
    '@id': `${siteRoot}#organization`,
    name: SITE_OWNER_NAME,
    url: siteRoot,
    email: SITE_CONTACT_EMAIL,
    telephone: SITE_CONTACT_PHONE,
    logo: {
      '@type': 'ImageObject',
      url: socialImageUrl,
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
    },
    sameAs: VERIFIED_SAME_AS_URLS,
  };

  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${siteRoot}#website`,
    name: 'M R S Portfolio & Concierge',
    url: siteRoot,
    description: meta.description,
    inLanguage: 'en-US',
    publisher: { '@id': `${siteRoot}#organization` },
  };

  const personNode = {
    '@type': 'Person',
    '@id': `${siteRoot}#person`,
    name: SITE_OWNER_NAME,
    alternateName: 'Mrshahinx',
    jobTitle: 'IT Support Professional & Web Manager',
    email: SITE_CONTACT_EMAIL,
    telephone: SITE_CONTACT_PHONE,
    url: INITIAL_BIO_PROFILE.socials.gravatarUrl,
    image: socialImageUrl,
    sameAs: VERIFIED_SAME_AS_URLS,
    knowsAbout: [
      'Information Technology Support',
      'Remote System Administration',
      'Microsoft 365 & Office Workflows',
      'Document Management',
      'Web Management',
      'Technical Writing',
    ],
  };

  const graph: Array<Record<string, unknown>> = [];

  if (meta.pageType === 'home') {
    graph.push(organizationNode, websiteNode, personNode, {
      '@type': 'ProfilePage',
      '@id': `${pageUrl}#profilepage`,
      url: pageUrl,
      name: meta.title,
      dateModified: meta.lastUpdated,
      isPartOf: { '@id': `${siteRoot}#website` },
      mainEntity: { '@id': `${siteRoot}#person` },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: socialImageUrl,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
      },
    });
  } else {
    graph.push(organizationNode, websiteNode);
  }

  if (meta.breadcrumbs.length > 1) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: meta.breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.name,
        item: absUrl(origin, crumb.path),
      })),
    });
  }

  if (meta.pageType === 'platforms') {
    graph.push({
      '@type': 'ItemList',
      name: 'M R S Digital Platforms & Ventures',
      numberOfItems: SITE_COUNTS.platforms,
      itemListElement: INITIAL_BIO_PROFILE.projects.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: p.title,
        url: absUrl(origin, `/platforms/${getPlatformSlug(p)}`),
      })),
    });
  }

  if (meta.pageType === 'services') {
    graph.push({
      '@type': 'ItemList',
      name: 'M R S Remote IT Support & Web Services',
      numberOfItems: SITE_COUNTS.services,
      itemListElement: (INITIAL_BIO_PROFILE.whatICanHelpWith || []).map((svc, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: svc,
        url: absUrl(origin, '/services'),
      })),
    });
    graph.push({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How are remote IT support and administrative services delivered?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Services are delivered remotely across global time zones using asynchronous ticketing, email communication (mr216873@gmail.com), and scheduled Calendly consultations.',
          },
        },
        {
          '@type': 'Question',
          name: 'Which operating systems and tools does M R S support?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Support spans Windows PC troubleshooting, Android devices, browsers, Wi-Fi connectivity, Microsoft 365 (Word, Excel, PowerPoint), WordPress, and Blogger CMS.',
          },
        },
      ],
    });
  }

  if (meta.pageType === 'platform-detail' && meta.platform) {
    const slug = getPlatformSlug(meta.platform);
    graph.push({
      '@type': 'WebApplication',
      name: meta.platform.title,
      applicationCategory: meta.platform.category,
      operatingSystem: 'All',
      url: meta.platform.link,
      mainEntityOfPage: absUrl(origin, `/platforms/${slug}`),
      description: meta.platform.description,
      image: socialImageUrl,
      creator: { '@id': `${siteRoot}#organization` },
    });
    graph.push({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: `Who is ${meta.platform.title} built for?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `${meta.platform.title} belongs to ${meta.platform.category} and is designed for visitors seeking ${meta.platform.description}`,
          },
        },
        {
          '@type': 'Question',
          name: `How do I access ${meta.platform.title}?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `You can launch ${meta.platform.title} directly from this page via ${meta.platform.link}.`,
          },
        },
      ],
    });
  }

  if (meta.pageType === 'guide-detail' && meta.guide) {
    graph.push({
      '@type': 'Article',
      headline: meta.guide.title,
      description: meta.guide.metaDescription,
      datePublished: meta.guide.publishedDate,
      dateModified: meta.guide.updatedDate,
      image: socialImageUrl,
      author: {
        '@type': 'Person',
        name: SITE_OWNER_NAME,
        url: absUrl(origin, '/about'),
      },
      publisher: { '@id': `${siteRoot}#organization` },
      mainEntityOfPage: pageUrl,
    });
    if (!meta.guide.isTemplate && meta.guide.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: meta.guide.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }
  }

  if (meta.pageType === 'about') {
    graph.push(personNode, {
      '@type': 'AboutPage',
      url: pageUrl,
      name: meta.title,
      dateModified: meta.lastUpdated,
      mainEntity: { '@id': `${siteRoot}#person` },
    });
  }

  if (meta.pageType === 'contact') {
    graph.push({
      '@type': 'ContactPage',
      url: pageUrl,
      name: meta.title,
      dateModified: meta.lastUpdated,
      mainEntity: { '@id': `${siteRoot}#organization` },
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function renderNavHeader(): string {
  return `<header style="border-bottom:1px solid #1E293B;padding:16px 24px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
  <a href="/" style="font-weight:700;font-size:18px;color:#E2B867;text-decoration:none;">M R S Portfolio &amp; Concierge</a>
  <nav aria-label="Primary Navigation" style="display:flex;flex-wrap:wrap;gap:16px;font-size:14px;">
    <a href="/about" style="color:#F8FAFC;text-decoration:none;">About</a>
    <a href="/services" style="color:#F8FAFC;text-decoration:none;">Services (${SITE_COUNTS.services})</a>
    <a href="/platforms" style="color:#F8FAFC;text-decoration:none;">Platforms (${SITE_COUNTS.platforms})</a>
    <a href="/guides" style="color:#F8FAFC;text-decoration:none;">Guides (${SITE_COUNTS.guides})</a>
    <a href="/contact" style="color:#F8FAFC;text-decoration:none;">Contact</a>
  </nav>
</header>`;
}

function renderBreadcrumbs(meta: SiteRouteMetadata): string {
  if (meta.breadcrumbs.length <= 1) return '';
  return `<nav aria-label="Breadcrumb" style="font-size:13px;color:#94A3B8;margin-bottom:16px;">
  ${meta.breadcrumbs
    .map((b, idx) =>
      idx === meta.breadcrumbs.length - 1
        ? `<span>${escapeAttr(b.name)}</span>`
        : `<a href="${escapeAttr(b.path)}" style="color:#E2B867;">${escapeAttr(b.name)}</a>`
    )
    .join(' / ')}
</nav>`;
}

function renderFooter(meta: SiteRouteMetadata): string {
  return `<footer style="border-top:1px solid #1E293B;padding:24px;margin-top:40px;font-size:13px;color:#94A3B8;text-align:center;">
  <p>Last updated: <time datetime="${escapeAttr(meta.lastUpdated)}">${escapeAttr(meta.lastUpdated)}</time> &bull; Contact: <a href="mailto:${escapeAttr(SITE_CONTACT_EMAIL)}" style="color:#E2B867;">${escapeAttr(SITE_CONTACT_EMAIL)}</a></p>
  <nav aria-label="Trust &amp; Governance Links" style="display:flex;flex-wrap:wrap;justify-content:center;gap:14px;margin:12px 0;">
    <a href="/about" style="color:#CBD5E1;">About</a>
    <a href="/services" style="color:#CBD5E1;">Services</a>
    <a href="/platforms" style="color:#CBD5E1;">Platforms</a>
    <a href="/guides" style="color:#CBD5E1;">Guides</a>
    <a href="/contact" style="color:#CBD5E1;">Contact</a>
    <a href="/privacy" style="color:#CBD5E1;">Privacy Policy</a>
    <a href="/terms" style="color:#CBD5E1;">Terms of Service</a>
    <a href="/disclosure" style="color:#CBD5E1;">Advertising &amp; Partner Disclosure</a>
  </nav>
  <nav aria-label="Verified External Profiles" style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:10px 0;">
    <a href="${escapeAttr(INITIAL_BIO_PROFILE.socials.gravatarUrl)}" rel="noopener noreferrer">Gravatar</a>
    <a href="${escapeAttr(INITIAL_BIO_PROFILE.socials.linkedinUrl)}" rel="noopener noreferrer">LinkedIn</a>
    <a href="${escapeAttr(INITIAL_BIO_PROFILE.socials.githubUrl)}" rel="noopener noreferrer">GitHub</a>
    <a href="${escapeAttr(INITIAL_BIO_PROFILE.socials.xUrl)}" rel="noopener noreferrer">X (Twitter)</a>
    <a href="${escapeAttr(INITIAL_BIO_PROFILE.socials.blueskyUrl)}" rel="noopener noreferrer">Bluesky</a>
    <a href="${escapeAttr(INITIAL_BIO_PROFILE.socials.wordpressUrl)}" rel="noopener noreferrer">WordPress</a>
    <a href="https://mrxshahin.blogspot.com/" rel="noopener noreferrer">Blogger Tech Blog</a>
  </nav>
  <p>&copy; 2024&ndash;2026 M R S. All Rights Reserved.</p>
</footer>`;
}

export function renderStaticBodyMarkup(meta: SiteRouteMetadata): string {
  const breadcrumbs = renderBreadcrumbs(meta);
  let bodyContent = '';

  if (meta.pageType === 'home') {
    const serviceItems = (INITIAL_BIO_PROFILE.whatICanHelpWith || [])
      .map((item) => `<li>${escapeAttr(item)}</li>`)
      .join('\n          ');
    const platformItems = INITIAL_BIO_PROFILE.projects
      .map((p) => {
        const slug = getPlatformSlug(p);
        return `<li><article><h3><a href="/platforms/${escapeAttr(slug)}">${escapeAttr(p.title)}</a> &mdash; ${escapeAttr(p.category)}</h3><p>${escapeAttr(p.description)}</p><p><a href="${escapeAttr(p.link)}" rel="noopener noreferrer" target="_blank">Open ${escapeAttr(p.title)} Live</a></p></article></li>`;
      })
      .join('\n          ');
    const skillItems = (INITIAL_BIO_PROFILE.skillsList || [])
      .map((s) => `<li><strong>${escapeAttr(s.category)}:</strong> ${escapeAttr(s.skills.join(', '))}</li>`)
      .join('\n          ');
    const guideItems = GUIDES_CATALOG.map(
      (g) => `<li><a href="/guides/${escapeAttr(g.slug)}">${escapeAttr(g.title)}</a> &mdash; Updated <time datetime="${escapeAttr(g.updatedDate)}">${escapeAttr(g.updatedDate)}</time></li>`
    ).join('\n          ');
    const sponsorItems = SPONSOR_AD_LINKS.slice(0, 4)
      .map(
        (sp) =>
          `<li><a href="${escapeAttr(sp.url)}" rel="sponsored noopener noreferrer" target="_blank">${escapeAttr(sp.title)}</a> (${escapeAttr(sp.category)})</li>`
      )
      .join('\n          ');

    bodyContent = `
      <section aria-labelledby="hero-heading">
        <h1 id="hero-heading">${escapeAttr(meta.h1)}</h1>
        <p>${escapeAttr(INITIAL_BIO_PROFILE.roleTitle)}</p>
        <p>${escapeAttr(INITIAL_BIO_PROFILE.aboutDetails)}</p>
        <p>Remote availability: ${escapeAttr(INITIAL_BIO_PROFILE.location)} &bull; Direct contact: <a href="mailto:${escapeAttr(SITE_CONTACT_EMAIL)}">${escapeAttr(SITE_CONTACT_EMAIL)}</a> &bull; Last updated: <time datetime="${escapeAttr(meta.lastUpdated)}">${escapeAttr(meta.lastUpdated)}</time></p>
      </section>
      <section aria-labelledby="services-heading">
        <h2 id="services-heading">Remote IT Support &amp; Administrative Services (${SITE_COUNTS.services} Core Services)</h2>
        <ul>
          ${serviceItems}
        </ul>
        <p><a href="/services">Compare all ${SITE_COUNTS.services} services &amp; FAQs</a></p>
      </section>
      <section aria-labelledby="platforms-heading">
        <h2 id="platforms-heading">Featured Digital Platforms &amp; Ventures (${SITE_COUNTS.platforms} Live Projects)</h2>
        <ul>
          ${platformItems}
        </ul>
        <p><a href="/platforms">Explore all ${SITE_COUNTS.platforms} digital platforms</a></p>
      </section>
      <section aria-labelledby="skills-heading">
        <h2 id="skills-heading">Core Competencies (${SITE_COUNTS.skillCategories} Groups, ${SITE_COUNTS.capabilities} Capabilities)</h2>
        <ul>
          ${skillItems}
        </ul>
      </section>
      <section aria-labelledby="guides-heading">
        <h2 id="guides-heading">Technical Guides &amp; Resources (${SITE_COUNTS.guides} Guides)</h2>
        <ul>
          ${guideItems}
        </ul>
      </section>
      <section aria-labelledby="sponsors-heading">
        <h2 id="sponsors-heading">Sponsored Partners Disclosure (${SITE_COUNTS.sponsors} Partners)</h2>
        <p>This site includes clearly labeled sponsored partner links (<a href="/disclosure">read full advertising disclosure</a>). Outbound ad links carry <code>rel="sponsored noopener"</code>:</p>
        <ul>
          ${sponsorItems}
        </ul>
      </section>`;
  } else if (meta.pageType === 'about') {
    bodyContent = `
      <article>
        <h1>${escapeAttr(meta.h1)}</h1>
        <p><strong>Direct Summary:</strong> M R S is an independent Certified IT Support Professional, Remote Administrator, Documentation Specialist, and Web Manager providing remote technical troubleshooting, Microsoft 365 administration, and digital operations since 2018.</p>
        <h2>Who Runs This Website &amp; Why It Exists</h2>
        <p>This website is owned and operated by M R S (${escapeAttr(SITE_CONTACT_EMAIL)}) to serve as a central directory for remote IT support services, ${SITE_COUNTS.platforms} live web platforms, practical troubleshooting guides, and verified contact channels.</p>
        <h2>Experience &amp; Credentials Policy</h2>
        <p>Technical articles and troubleshooting guides have been published continuously since 2018. Formal academic history and certifications are preserved inside M R S's downloadable Executive CV (PDF) with human verification.</p>
        <p><em>First-hand notes:</em> [ADD YOUR OWN EXPERIENCE HERE]</p>
        <h2>Working Languages</h2>
        <ul>
          ${(INITIAL_BIO_PROFILE.languages || []).map((l) => `<li>${escapeAttr(l.name)}: ${escapeAttr(l.level)}</li>`).join('')}
        </ul>
      </article>`;
  } else if (meta.pageType === 'services') {
    bodyContent = `
      <article>
        <h1>${escapeAttr(meta.h1)}</h1>
        <p><strong>Direct Summary:</strong> M R S delivers ${SITE_COUNTS.services} remote service areas spanning Windows/Android IT troubleshooting, Microsoft 365 document workflows, WordPress/Blogger website management, and technical writing across global time zones.</p>
        <h2>Who It Is For &amp; How to Choose</h2>
        <p>Ideal for founders, small businesses, distributed teams, and individuals seeking reliable asynchronous support without hiring full-time staff. [ADD YOUR OWN EXPERIENCE HERE]</p>
        <h2>Service Offerings (${SITE_COUNTS.services} Areas)</h2>
        <ul>
          ${(INITIAL_BIO_PROFILE.whatICanHelpWith || []).map((s) => `<li>${escapeAttr(s)}</li>`).join('')}
        </ul>
        <h2>Service Scope Comparison</h2>
        <table>
          <thead><tr><th>Category</th><th>Primary Tools</th><th>Deliverable Focus</th></tr></thead>
          <tbody>
            <tr><td>IT Support &amp; Troubleshooting</td><td>Windows PC, Android, Wi-Fi, Browsers</td><td>System diagnostics, connectivity fixes, guidance</td></tr>
            <tr><td>Virtual Assistance &amp; Office</td><td>Microsoft Word, Excel, PowerPoint, Email</td><td>Formatting, data cleanup, correspondence</td></tr>
            <tr><td>Web &amp; Content Operations</td><td>WordPress, Blogger CMS, DNS, SEO</td><td>Publishing, QA testing, on-page structure</td></tr>
          </tbody>
        </table>
        <h2>Frequently Asked Questions</h2>
        <details open><summary>How are remote IT support and administrative services delivered?</summary><p>Services are delivered remotely using asynchronous ticketing, email (${escapeAttr(SITE_CONTACT_EMAIL)}), and scheduled Calendly consultations.</p></details>
        <details open><summary>Which operating systems and tools does M R S support?</summary><p>Windows PC, Android, major browsers, Wi-Fi troubleshooting, Microsoft 365, WordPress, and Blogger CMS.</p></details>
      </article>`;
  } else if (meta.pageType === 'platforms') {
    bodyContent = `
      <article>
        <h1>${escapeAttr(meta.h1)}</h1>
        <p><strong>Direct Summary:</strong> Explore all ${SITE_COUNTS.platforms} live digital platforms operated by M R S across IT services, streaming media, software directories, privacy tools, e-commerce, humanitarian work, AI assistance, and technical publishing.</p>
        <h2>Platform Directory &amp; Comparison</h2>
        <table>
          <thead><tr><th>Platform</th><th>Category</th><th>Summary</th><th>Link</th></tr></thead>
          <tbody>
            ${INITIAL_BIO_PROFILE.projects
              .map(
                (p) =>
                  `<tr><td><a href="/platforms/${escapeAttr(getPlatformSlug(p))}">${escapeAttr(p.title)}</a></td><td>${escapeAttr(p.category)}</td><td>${escapeAttr(p.description)}</td><td><a href="${escapeAttr(p.link)}" target="_blank" rel="noopener noreferrer">Visit Live Site</a></td></tr>`
              )
              .join('')}
          </tbody>
        </table>
        <p><em>Operator note:</em> [ADD YOUR OWN EXPERIENCE HERE]</p>
      </article>`;
  } else if (meta.pageType === 'platform-detail' && meta.platform) {
    const p = meta.platform;
    bodyContent = `
      <article>
        <h1>${escapeAttr(meta.h1)}</h1>
        <p><strong>Direct Summary:</strong> ${escapeAttr(p.title)} is a live ${escapeAttr(p.category)} platform maintained by M R S. ${escapeAttr(p.description)}</p>
        <h2>Who It Is For &amp; How to Choose</h2>
        <p>Choose ${escapeAttr(p.title)} if you need ${escapeAttr(p.tags.join(', '))}. [ADD YOUR OWN EXPERIENCE HERE]</p>
        <h2>Platform Highlights</h2>
        <table>
          <thead><tr><th>Attribute</th><th>Detail</th></tr></thead>
          <tbody>
            <tr><td>Category</td><td>${escapeAttr(p.category)}</td></tr>
            <tr><td>Badge</td><td>${escapeAttr(p.badge || p.category)}</td></tr>
            <tr><td>Focus Tags</td><td>${escapeAttr(p.tags.join(', '))}</td></tr>
            <tr><td>Live Address</td><td><a href="${escapeAttr(p.link)}" target="_blank" rel="noopener noreferrer">${escapeAttr(p.link)}</a></td></tr>
          </tbody>
        </table>
        <h2>Frequently Asked Questions</h2>
        <details open><summary>Who is ${escapeAttr(p.title)} built for?</summary><p>${escapeAttr(p.title)} belongs to ${escapeAttr(p.category)} and serves visitors seeking ${escapeAttr(p.description)}</p></details>
        <details open><summary>How do I access ${escapeAttr(p.title)}?</summary><p>Follow the direct link to open <a href="${escapeAttr(p.link)}" target="_blank" rel="noopener noreferrer">${escapeAttr(p.title)}</a>.</p></details>
      </article>`;
  } else if (meta.pageType === 'guides') {
    bodyContent = `
      <article>
        <h1>${escapeAttr(meta.h1)}</h1>
        <p><strong>Direct Summary:</strong> Browse ${SITE_COUNTS.guides} structured IT troubleshooting checklists, Microsoft 365 workflow guides, and our reusable guide template written for clarity and practical execution.</p>
        <h2>Available Guides &amp; Template</h2>
        <ul>
          ${GUIDES_CATALOG.map(
            (g) =>
              `<li><h3><a href="/guides/${escapeAttr(g.slug)}">${escapeAttr(g.title)}</a></h3><p>${escapeAttr(g.directAnswer)}</p><p>Updated: <time datetime="${escapeAttr(g.updatedDate)}">${escapeAttr(g.updatedDate)}</time></p></li>`
          ).join('')}
        </ul>
      </article>`;
  } else if (meta.pageType === 'guide-detail' && meta.guide) {
    const g = meta.guide;
    bodyContent = `
      <article>
        <h1>${escapeAttr(g.title)}</h1>
        <p>By <a href="/about">${escapeAttr(SITE_OWNER_NAME)}</a> &bull; Published <time datetime="${escapeAttr(g.publishedDate)}">${escapeAttr(g.publishedDate)}</time> &bull; Last updated <time datetime="${escapeAttr(g.updatedDate)}">${escapeAttr(g.updatedDate)}</time></p>
        <p><strong>Direct Answer:</strong> ${escapeAttr(g.directAnswer)}</p>
        <p><strong>Who This Is For:</strong> ${escapeAttr(g.audience)}</p>
        <h2>Step-by-Step Guide</h2>
        ${g.steps.map((st) => `<h3>${escapeAttr(st.heading)}</h3><p>${escapeAttr(st.detail)}</p>`).join('')}
        <h2>Comparison Table</h2>
        <table>
          <thead><tr><th>Criteria</th><th>Option A</th><th>Option B</th></tr></thead>
          <tbody>
            ${g.comparisonRows.map((r) => `<tr><td>${escapeAttr(r.label)}</td><td>${escapeAttr(r.optionA)}</td><td>${escapeAttr(r.optionB)}</td></tr>`).join('')}
          </tbody>
        </table>
        <h2>Author Notes &amp; Media Placeholder</h2>
        <p>${escapeAttr(g.experiencePlaceholder)}</p>
        <p>${escapeAttr(g.photoPlaceholder)}</p>
        <h2>Frequently Asked Questions</h2>
        ${g.faqs.map((f) => `<details open><summary>${escapeAttr(f.question)}</summary><p>${escapeAttr(f.answer)}</p></details>`).join('')}
      </article>`;
  } else if (meta.pageType === 'contact') {
    bodyContent = `
      <article>
        <h1>${escapeAttr(meta.h1)}</h1>
        <p><strong>Direct Summary:</strong> Reach M R S directly by email at <a href="mailto:${escapeAttr(SITE_CONTACT_EMAIL)}">${escapeAttr(SITE_CONTACT_EMAIL)}</a>, phone at ${escapeAttr(SITE_CONTACT_PHONE)}, or schedule a meeting via Calendly.</p>
        <ul>
          <li>Email: <a href="mailto:${escapeAttr(SITE_CONTACT_EMAIL)}">${escapeAttr(SITE_CONTACT_EMAIL)}</a></li>
          <li>Phone: ${escapeAttr(SITE_CONTACT_PHONE)}</li>
          <li>Calendly: <a href="${escapeAttr(INITIAL_BIO_PROFILE.socials.calendlyUrl || 'https://calendly.com/mrxshahin')}" rel="noopener noreferrer" target="_blank">Book Consultation</a></li>
          <li>Operating Model: ${escapeAttr(INITIAL_BIO_PROFILE.location)}</li>
        </ul>
      </article>`;
  } else if (meta.pageType === 'privacy') {
    bodyContent = `
      <article>
        <h1>${escapeAttr(meta.h1)}</h1>
        <p>M R S Portfolio collects only what is needed to respond to contact inquiries, deliver requested update emails, and verify human requests for downloadable CV credentials.</p>
        <ul>
          <li><strong>Contact Inquiries:</strong> Messages submitted via the contact form are routed to ${escapeAttr(SITE_CONTACT_EMAIL)} and stored only for responding to your inquiry.</li>
          <li><strong>Newsletter Opt-In:</strong> Email update subscriptions are strictly optional and include one-click unsubscribe.</li>
          <li><strong>Analytics &amp; Tags:</strong> Google Tag Manager and Google Analytics 4 measure aggregate traffic and promotional interaction events.</li>
          <li><strong>No Resale:</strong> Visitor data and verification captures are never sold or rented to data brokers.</li>
          <li><strong>Requests:</strong> Contact <a href="mailto:${escapeAttr(SITE_CONTACT_EMAIL)}">${escapeAttr(SITE_CONTACT_EMAIL)}</a> to inspect or delete any submitted record.</li>
        </ul>
      </article>`;
  } else if (meta.pageType === 'terms') {
    bodyContent = `
      <article>
        <h1>${escapeAttr(meta.h1)}</h1>
        <p>Public browsing of M R S Portfolio, live venture directories, and technical guides is free. Remote IT support and web management services are scoped individually by mutual agreement via ${escapeAttr(SITE_CONTACT_EMAIL)}.</p>
        <ul>
          <li>Automated scraping and misrepresentation of downloadable executive credentials are prohibited.</li>
          <li>All external platforms and third-party partner links are governed by their respective destinations.</li>
        </ul>
      </article>`;
  } else if (meta.pageType === 'disclosure') {
    bodyContent = `
      <article>
        <h1>${escapeAttr(meta.h1)}</h1>
        <p><strong>Advertising &amp; Affiliate Disclosure:</strong> To keep tutorials, guides, and portfolio resources free, this website displays ${SITE_COUNTS.sponsors} clearly labeled sponsored partner links and Monetag advertising placements. Clicking sponsored links may generate referral revenue at no cost to visitors. All outbound ad links include <code>rel="sponsored noopener"</code>.</p>
        <h2>Listed Sponsored Partners (${SITE_COUNTS.sponsors} Active Placements)</h2>
        <ul>
          ${SPONSOR_AD_LINKS.map(
            (sp) =>
              `<li><a href="${escapeAttr(sp.url)}" rel="sponsored noopener noreferrer" target="_blank">${escapeAttr(sp.title)}</a> &mdash; ${escapeAttr(sp.category)}: ${escapeAttr(sp.summary)}</li>`
          ).join('')}
        </ul>
      </article>`;
  } else {
    bodyContent = `
      <article>
        <h1>${escapeAttr(meta.h1)}</h1>
        <p>The page you requested was not found. Use the links below to browse our verified IT services, platforms, guides, or contact page.</p>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/services">Services (${SITE_COUNTS.services})</a></li>
          <li><a href="/platforms">Platforms (${SITE_COUNTS.platforms})</a></li>
          <li><a href="/guides">Guides (${SITE_COUNTS.guides})</a></li>
          <li><a href="/contact">Contact</a></li>
        </ul>
      </article>`;
  }

  return `<div class="mrs-ssr-shell" style="max-width:1080px;margin:0 auto;color:#F8FAFC;background:#0B0F19;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;">
  ${renderNavHeader()}
  <main style="padding:28px 24px;">
    ${breadcrumbs}
    ${bodyContent}
  </main>
  ${renderFooter(meta)}
</div>`;
}

export function applyRouteSeoToHtml(
  templateHtml: string,
  rawPath: string,
  origin: string = DEFAULT_SITE_ORIGIN,
  lastUpdatedIso?: string
): string {
  const meta = resolveSiteRoute(rawPath, lastUpdatedIso);
  const canonicalRaw = absUrl(origin, meta.path);
  const imageRaw = absUrl(origin, OG_IMAGE_PATH);
  const isHttps = imageRaw.startsWith('https://');
  const structuredData = buildStructuredDataGraph(meta, origin);

  const safeTitle = escapeAttr(meta.title);
  const safeDesc = escapeAttr(meta.description);
  const safeCanonical = escapeAttr(canonicalRaw);
  const safeImg = escapeAttr(imageRaw);

  let html = templateHtml;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);

  // Replace meta description
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );

  // Replace canonical, og, twitter tags (ensuring absolute URLs and 1200x630 dimensions)
  html = html
    .replace(
      /<link\s+id="canonical-link"\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link id="canonical-link" rel="canonical" href="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${meta.pageType === 'guide-detail' ? 'article' : meta.pageType === 'home' ? 'profile' : 'website'}" />`
    )
    .replace(
      /<meta\s+id="og-url-meta"\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta id="og-url-meta" property="og:url" content="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+id="og-image-meta"\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta id="og-image-meta" property="og:image" content="${safeImg}" />`
    )
    .replace(
      /<meta\s+id="og-image-secure-meta"\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/i,
      isHttps ? `<meta id="og-image-secure-meta" property="og:image:secure_url" content="${safeImg}" />` : ''
    )
    .replace(
      /<meta\s+property="og:image:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:type" content="image/png" />`
    )
    .replace(
      /<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />`
    )
    .replace(
      /<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />`
    )
    .replace(
      /<meta\s+id="twitter-url-meta"\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta id="twitter-url-meta" name="twitter:url" content="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+id="twitter-image-meta"\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta id="twitter-image-meta" name="twitter:image" content="${safeImg}" />`
    );

  // Replace JSON-LD script block cleanly
  html = html.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">\n${escapeJsonLd(structuredData)}\n    </script>`
  );

  // Inject pre-rendered semantic HTML inside <div id="root">...</div> idempotently
  const ssrBody = `<!--SSR_ROOT-->${renderStaticBodyMarkup(meta)}<!--/SSR_ROOT-->`;
  if (/<!--SSR_ROOT-->[\s\S]*?<!--\/SSR_ROOT-->/i.test(html)) {
    html = html.replace(/<!--SSR_ROOT-->[\s\S]*?<!--\/SSR_ROOT-->/i, ssrBody);
  } else {
    html = html.replace(/<div id="root"><\/div>/i, `<div id="root">${ssrBody}</div>`);
  }

  return html;
}
