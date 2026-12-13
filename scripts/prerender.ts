import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_SITE_ORIGIN, STATIC_SITE_ROUTES } from '../src/seo/siteCatalog.ts';
import { applyRouteSeoToHtml } from '../src/seo/staticRenderer.ts';
import { generateRssFeed, generateRobotsTxt, generateSitemapXml } from '../src/server/promotion.ts';

const MAX_PRECACHE_BYTES = 5 * 1024 * 1024;
const PRECACHE_EXTS = new Set([
  '.js',
  '.css',
  '.html',
  '.ico',
  '.png',
  '.svg',
  '.jpg',
  '.jpeg',
  '.webp',
  '.woff',
  '.woff2',
  '.webmanifest',
]);

function collectDistFiles(dir: string, rootDir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectDistFiles(fullPath, rootDir, out);
    } else if (entry.isFile()) {
      out.push(path.relative(rootDir, fullPath).split(path.sep).join('/'));
    }
  }
  return out;
}

function buildPrecacheManifest(distDir: string): Array<{ url: string; revision: string | null }> {
  const relPaths = collectDistFiles(distDir, distDir).sort();
  const entries: Array<{ url: string; revision: string | null }> = [];

  for (const rel of relPaths) {
    if (rel === 'sw.js' || /^workbox-[^/]+\.js$/i.test(rel)) continue;
    if (rel === 'og-social-card.png') continue; // Runtime cached with StaleWhileRevalidate
    if (rel.startsWith('assets/aistudio/')) continue;

    // Exclude nested prerendered subroute index.html duplicates; NavigationRoute binds to root index.html
    if (rel !== 'index.html' && rel.endsWith('/index.html')) continue;

    const ext = path.extname(rel).toLowerCase();
    if (!PRECACHE_EXTS.has(ext)) continue;

    const fullPath = path.join(distDir, rel);
    const stat = fs.statSync(fullPath);
    if (stat.size > MAX_PRECACHE_BYTES) continue;

    const isContentHashedAsset = /^assets\/.+-[A-Za-z0-9_-]{8}\.[a-z0-9]+$/i.test(rel);
    if (isContentHashedAsset) {
      entries.push({ url: rel, revision: null });
    } else {
      const md5 = crypto.createHash('md5').update(fs.readFileSync(fullPath)).digest('hex');
      entries.push({ url: rel, revision: md5 });
    }
  }

  return entries;
}

function injectSwPrecacheManifest(distDir: string): number {
  const swPath = path.join(distDir, 'sw.js');
  if (!fs.existsSync(swPath)) return 0;

  const manifest = buildPrecacheManifest(distDir);
  const swContent = fs.readFileSync(swPath, 'utf-8');
  const pattern = /([A-Za-z_$][\w$]*\.precacheAndRoute\()\[[\s\S]*?\](,\s*\{\s*\}\))/;

  if (!pattern.test(swContent)) {
    throw new Error(`Could not locate precacheAndRoute call in ${swPath}`);
  }

  const nextSw = swContent.replace(pattern, (_match, prefix: string, suffix: string) => {
    return `${prefix}${JSON.stringify(manifest)}${suffix}`;
  });
  fs.writeFileSync(swPath, nextSw, 'utf-8');
  return manifest.length;
}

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

  const precacheCount = injectSwPrecacheManifest(distDir);

  console.log(
    `[prerender] Built ${STATIC_SITE_ROUTES.length} static routes + 404.html, sitemap.xml, robots.txt, rss.xml, and synced ${precacheCount} SW precache entries in ${distDir}`
  );
}

main();

