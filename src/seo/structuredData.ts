import { INITIAL_BIO_PROFILE } from '../data/defaultProfile.ts';
import {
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
} from './siteCatalog.ts';

export function absSeoUrl(origin: string, path: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanOrigin}${cleanPath}`;
}

export function buildStructuredDataGraph(
  meta: SiteRouteMetadata,
  origin: string
): Record<string, unknown> {
  const siteRoot = absSeoUrl(origin, '/');
  const pageUrl = absSeoUrl(origin, meta.path);
  const socialImageUrl = absSeoUrl(origin, OG_IMAGE_PATH);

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
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteRoot}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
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

  if (meta.breadcrumbs.length > 1 && meta.pageType !== 'not-found' && meta.pageType !== 'admin') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: meta.breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.name,
        item: absSeoUrl(origin, crumb.path),
      })),
    });
  }

  if (meta.pageType === 'updates') {
    graph.push({
      '@type': 'CollectionPage',
      '@id': `${pageUrl}#collection`,
      url: pageUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { '@id': `${siteRoot}#website` },
    });
  }

  if (meta.pageType === 'platforms') {
    graph.push({
      '@type': 'CollectionPage',
      '@id': `${pageUrl}#collection`,
      url: pageUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { '@id': `${siteRoot}#website` },
    });
    graph.push({
      '@type': 'ItemList',
      name: 'M R S Digital Platforms & Ventures',
      numberOfItems: SITE_COUNTS.platforms,
      itemListElement: INITIAL_BIO_PROFILE.projects.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: p.title,
        url: absSeoUrl(origin, `/platforms/${getPlatformSlug(p)}`),
      })),
    });
  }

  if (meta.pageType === 'services') {
    graph.push({
      '@type': 'Service',
      serviceType: 'Remote IT Support, Administration & Web Operations',
      provider: { '@id': `${siteRoot}#organization` },
      areaServed: 'Worldwide',
      url: pageUrl,
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Core Remote Services',
        itemListElement: (INITIAL_BIO_PROFILE.whatICanHelpWith || []).map((svc) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: svc,
          },
        })),
      },
    });
    graph.push({
      '@type': 'ItemList',
      name: 'M R S Remote IT Support & Web Services',
      numberOfItems: SITE_COUNTS.services,
      itemListElement: (INITIAL_BIO_PROFILE.whatICanHelpWith || []).map((svc, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: svc,
        url: absSeoUrl(origin, '/services'),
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
      mainEntityOfPage: absSeoUrl(origin, `/platforms/${slug}`),
      description: meta.platform.description,
      image: socialImageUrl,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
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

  if (meta.pageType === 'guides') {
    graph.push({
      '@type': 'CollectionPage',
      '@id': `${pageUrl}#collection`,
      url: pageUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { '@id': `${siteRoot}#website` },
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
        url: absSeoUrl(origin, '/about'),
      },
      publisher: { '@id': `${siteRoot}#organization` },
      mainEntityOfPage: pageUrl,
    });
    if (!meta.guide.isTemplate && meta.guide.steps.length > 0) {
      graph.push({
        '@type': 'HowTo',
        name: meta.guide.title,
        description: meta.guide.directAnswer,
        step: meta.guide.steps.map((st, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: st.heading,
          text: st.detail,
        })),
      });
    }
    if (meta.guide.faqs.length > 0) {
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

  if (
    meta.pageType === 'privacy' ||
    meta.pageType === 'terms' ||
    meta.pageType === 'data-deletion' ||
    meta.pageType === 'disclosure'
  ) {
    graph.push({
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: meta.title,
      description: meta.description,
      dateModified: meta.lastUpdated,
      isPartOf: { '@id': `${siteRoot}#website` },
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
