import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_SITE_ORIGIN, STATIC_SITE_ROUTES } from '../src/seo/siteCatalog.ts';
import { applyRouteSeoToHtml } from '../src/seo/staticRenderer.ts';
import { generateRssFeed, generateRobotsTxt, generateSitemapXml } from '../src/server/promotion.ts';

function main() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const templatePath = path.join(distDir, 'index.html');

  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing Vite build output at ${templatePath}. Run "vite build" first.`);
  }

  const origin =
    (process.env.APP_URL || process.env.SHARED_APP_URL || DEFAULT_SITE_ORIGIN).trim().replace(/\/+$/, '');
  const baseTemplate = fs.readFileSync(templatePath, 'utf-8');

  for (const route of STATIC_SITE_ROUTES) {
    const rendered = applyRouteSeoToHtml(baseTemplate, route, origin);
    const outPath =
      route === '/'
        ? templatePath
        : path.join(distDir, route.replace(/^\/+/, ''), 'index.html');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, rendered, 'utf-8');
  }

  const notFoundRendered = applyRouteSeoToHtml(baseTemplate, '/404', origin);
  fs.writeFileSync(path.join(distDir, '404.html'), notFoundRendered, 'utf-8');

  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), generateSitemapXml(origin), 'utf-8');
  fs.writeFileSync(path.join(distDir, 'robots.txt'), generateRobotsTxt(origin), 'utf-8');
  fs.writeFileSync(path.join(distDir, 'rss.xml'), generateRssFeed(origin), 'utf-8');

  console.log(
    `[prerender] Built ${STATIC_SITE_ROUTES.length} static routes + 404.html, sitemap.xml, robots.txt, and rss.xml in ${distDir}`
  );
}

main();
