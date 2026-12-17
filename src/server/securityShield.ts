import crypto from 'crypto';
import helmet from 'helmet';
import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { serverConfig } from './config.ts';
import { extractBearerToken, extractHeaderSecret } from './authTokens.ts';

const ADMIN_OWNER_EMAIL = 'mr216873@gmail.com';
const HEALTH_PATHS = new Set(['/health', '/api/health', '/ready']);

// In-Memory IP Sliding Window Rate Limiters
interface RateBucket {
  count: number;
  resetAt: number;
}

const generalRateLimitStore = new Map<string, RateBucket>();
const sensitiveActionRateLimitStore = new Map<string, RateBucket>();
const submissionRateLimitStore = new Map<string, RateBucket>();
const authRateLimitStore = new Map<string, RateBucket>();

setInterval(() => {
  const now = Date.now();
  for (const store of [
    generalRateLimitStore,
    sensitiveActionRateLimitStore,
    submissionRateLimitStore,
    authRateLimitStore,
  ]) {
    for (const [ip, bucket] of store.entries()) {
      if (now > bucket.resetAt) store.delete(ip);
    }
  }
}, 5 * 60 * 1000);

export function extractClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string') return realIp.trim();
  const cfIp = req.headers['cf-connecting-ip'];
  if (typeof cfIp === 'string') return cfIp.trim();
  return req.socket.remoteAddress || req.ip || '127.0.0.1';
}

function normalizeRequestPath(rawPath: string): string {
  const collapsed = (rawPath || '/').toLowerCase().replace(/\/{2,}/g, '/').replace(/\/+$/, '');
  return collapsed || '/';
}

/**
 * 0. Production HTTPS Enforcement (redirects plain HTTP browser traffic to HTTPS)
 */
export function httpsRedirectMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!serverConfig.isProduction) {
    return next();
  }
  const normalizedPath = normalizeRequestPath(req.path);
  if (HEALTH_PATHS.has(normalizedPath)) {
    return next();
  }
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim();
  if (
    forwardedProto === 'http' &&
    /^[a-zA-Z0-9.-]+(?::[0-9]{1,5})?$/.test(rawHost) &&
    !rawHost.startsWith('127.0.0.1') &&
    !rawHost.startsWith('localhost')
  ) {
    return res.redirect(301, `https://${rawHost}${req.originalUrl}`);
  }
  next();
}

/**
 * 1. Helmet + Security Headers Middleware (CSP, HSTS, Clickjacking & MIME hardening)
 */
const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: [
        "'self'",
        'https://aistudio.google.com',
        'https://*.google.com',
        'https://*.googleusercontent.com',
        'https://*.usercontent.goog',
        'https://*.firebaseapp.com',
        'https://*.web.app',
        'https://tagmanager.google.com',
        'https://tagassistant.google.com',
      ],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'",
        ...(serverConfig.isProduction ? [] : ["'unsafe-eval'"]),
        'https://apis.google.com',
        'https://accounts.google.com',
        'https://*.firebaseapp.com',
        'https://*.web.app',
        'https://www.gstatic.com',
        'https://*.gstatic.com',
        'https://www.recaptcha.net',
        'https://www.googletagmanager.com',
        'https://*.googletagmanager.com',
        'https://tagmanager.google.com',
        'https://tagassistant.google.com',
        'https://cct.google',
        'https://www.google-analytics.com',
        'https://*.google-analytics.com',
        'https://*.analytics.google.com',
        'https://ssl.google-analytics.com',
        'https://www.google.com',
        'https://www.googleadservices.com',
        'https://adservice.google.com',
        'https://googleads.g.doubleclick.net',
        'https://*.doubleclick.net',
        'https://*.googlesyndication.com',
        'https://www.merchant-center-analytics.goog',
        'https://cdn.withpersona.com',
      ],
      styleSrc: [
        "'self'",
        "'unsafe-inline'",
        'https://fonts.googleapis.com',
        'https://accounts.google.com',
        'https://tagmanager.google.com',
        'https://tagassistant.google.com',
        'https://www.googletagmanager.com',
        'https://*.googletagmanager.com',
      ],
      fontSrc: [
        "'self'",
        'data:',
        'https://fonts.gstatic.com',
        'https://fonts.googleapis.com',
        'https://ssl.gstatic.com',
        'https://www.gstatic.com',
        'https://*.gstatic.com',
        'https://tagmanager.google.com',
        'https://tagassistant.google.com',
        'https://www.googletagmanager.com',
      ],
      imgSrc: [
        "'self'",
        'data:',
        'blob:',
        'https://lh3.googleusercontent.com',
        'https://*.googleusercontent.com',
        'https://www.googletagmanager.com',
        'https://*.googletagmanager.com',
        'https://tagmanager.google.com',
        'https://tagassistant.google.com',
        'https://www.google-analytics.com',
        'https://*.google-analytics.com',
        'https://analytics.google.com',
        'https://*.analytics.google.com',
        'https://ssl.google-analytics.com',
        'https://stats.g.doubleclick.net',
        'https://googleads.g.doubleclick.net',
        'https://*.doubleclick.net',
        'https://*.googlesyndication.com',
        'https://www.googleadservices.com',
        'https://adservice.google.com',
        'https://www.google.com',
        'https://ssl.gstatic.com',
        'https://www.gstatic.com',
        'https://*.gstatic.com',
        'https://fonts.gstatic.com',
        'https:',
      ],
      mediaSrc: ["'self'", 'data:', 'blob:', 'https:'],
      connectSrc: [
        "'self'",
        'ws:',
        'wss:',
        'https://apis.google.com',
        'https://accounts.google.com',
        'https://*.googleapis.com',
        'https://*.firebaseio.com',
        'https://*.firebaseapp.com',
        'https://*.web.app',
        'https://www.googletagmanager.com',
        'https://*.googletagmanager.com',
        'https://tagmanager.google.com',
        'https://tagassistant.google.com',
        'https://cct.google',
        'https://www.google-analytics.com',
        'https://*.google-analytics.com',
        'https://analytics.google.com',
        'https://*.analytics.google.com',
        'https://ssl.google-analytics.com',
        'https://stats.g.doubleclick.net',
        'https://googleads.g.doubleclick.net',
        'https://*.doubleclick.net',
        'https://www.googleadservices.com',
        'https://adservice.google.com',
        'https://www.google.com',
        'https://www.merchant-center-analytics.goog',
        'https://pagead2.googlesyndication.com',
        'https://*.googlesyndication.com',
        'https://*.withpersona.com',
        'https:',
      ],
      frameSrc: [
        "'self'",
        'https://apis.google.com',
        'https://accounts.google.com',
        'https://*.firebaseapp.com',
        'https://*.web.app',
        'https://www.googletagmanager.com',
        'https://tagmanager.google.com',
        'https://tagassistant.google.com',
        'https://*.withpersona.com',
        'https://withpersona.com',
        'https:',
      ],
      formAction: ["'self'", 'https://mail.google.com'],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  frameguard: false,
  hsts: serverConfig.isProduction ? { maxAge: 31536000, includeSubDomains: true } : false,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
});

export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction) {
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=(), payment=()');
  return helmetMiddleware(req, res, next);
}

/**
 * 1b. Strict API CORS & Cross-Origin Mutation Guard
 */
function buildAllowedHosts(req: Request): Set<string> {
  const hosts = new Set<string>();
  const addHost = (raw: string | undefined) => {
    if (!raw) return;
    const cleaned = raw.split(',')[0].trim().toLowerCase();
    if (cleaned) hosts.add(cleaned);
  };
  addHost(typeof req.headers['x-forwarded-host'] === 'string' ? req.headers['x-forwarded-host'] : undefined);
  addHost(typeof req.headers.host === 'string' ? req.headers.host : undefined);

  for (const envUrl of [serverConfig.appUrl, serverConfig.renderExternalUrl, serverConfig.sharedAppUrl]) {
    if (!envUrl) continue;
    try {
      hosts.add(new URL(envUrl).host.toLowerCase());
    } catch {}
  }
  hosts.add('camellia-assistant.ai.studio');
  return hosts;
}

export function isAllowedCorsOrigin(req: Request, originHeader: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(originHeader);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return false;
  }
  const originHost = parsed.host.toLowerCase();
  if (!serverConfig.isProduction && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')) {
    return true;
  }
  return buildAllowedHosts(req).has(originHost);
}

export function strictApiCorsMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!req.path.startsWith('/api/')) {
    return next();
  }
  const origin = String(req.headers.origin || '').trim();
  res.setHeader('Vary', 'Origin');

  if (origin) {
    if (!isAllowedCorsOrigin(req, origin)) {
      return res.status(403).json({ error: 'Cross-origin request blocked by policy.' });
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
}

/**
 * 2. Malicious Bot & Vulnerability Probe Defense Guard
 */
const SUSPICIOUS_PATHS = [
  '/.env',
  '/.git',
  '/.svn',
  '/.htaccess',
  '/.ds_store',
  '/wp-admin',
  '/wp-login',
  '/xmlrpc.php',
  '/phpmyadmin',
  '/pma',
  '/actuator',
  '/eval-stdin',
  '/cgi-bin',
  '/etc/passwd',
  '/win.ini',
  '/.aws',
];

const MALICIOUS_USER_AGENTS = [
  'sqlmap',
  'nikto',
  'acunetix',
  'nmap',
  'masscan',
  'zgrab',
  'havij',
  'dirbuster',
  'gobuster',
];

export function maliciousRequestGuard(req: Request, res: Response, next: NextFunction) {
  const urlLower = req.originalUrl.toLowerCase();
  const userAgent = String(req.headers['user-agent'] || '').toLowerCase();

  if (urlLower.includes('..') || urlLower.includes('%2e%2e') || urlLower.includes('\\')) {
    return res.status(403).json({ error: 'Illegal request pattern' });
  }

  if (SUSPICIOUS_PATHS.some((path) => urlLower.includes(path))) {
    return res.status(404).json({ error: 'Resource not found' });
  }

  if (MALICIOUS_USER_AGENTS.some((bot) => userAgent.includes(bot))) {
    return res.status(403).json({ error: 'Access forbidden for automated security scanners' });
  }

  next();
}

/**
 * 3. Adaptive In-Memory Rate Limiter Middleware
 */
function checkBucket(store: Map<string, RateBucket>, key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = store.get(key) || { count: 0, resetAt: now + windowMs };
  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + windowMs;
  }
  bucket.count++;
  store.set(key, bucket);
  return bucket.count <= limit;
}

export function adaptiveRateLimiter(req: Request, res: Response, next: NextFunction) {
  const normalizedPath = normalizeRequestPath(req.path);
  if (HEALTH_PATHS.has(normalizedPath)) {
    return next();
  }

  const ip = extractClientIp(req);

  const isAuthAttempt =
    normalizedPath === '/api/auth/signin' ||
    normalizedPath === '/api/auth/signup';
  const isSubmission =
    normalizedPath.startsWith('/api/inquiries') ||
    normalizedPath.startsWith('/api/subscribe');
  const isSensitiveVerification =
    normalizedPath.startsWith('/api/verify-human-face') ||
    normalizedPath.startsWith('/api/persona') ||
    normalizedPath.startsWith('/api/generate-cv-pdf') ||
    normalizedPath.startsWith('/api/notify-cv-download');

  if (isAuthAttempt) {
    if (!checkBucket(authRateLimitStore, ip, 12, 15 * 60 * 1000)) {
      return res.status(429).json({
        error: 'Too many authentication attempts. Please wait 15 minutes before trying again.',
      });
    }
  } else if (isSubmission) {
    if (!checkBucket(submissionRateLimitStore, ip, 10, 5 * 60 * 1000)) {
      return res.status(429).json({
        error: 'Too many submissions. Please wait 5 minutes before trying again.',
      });
    }
  } else if (isSensitiveVerification) {
    if (!checkBucket(sensitiveActionRateLimitStore, ip, 20, 60 * 1000)) {
      return res.status(429).json({
        error: 'Verification rate limit exceeded. Please wait a moment before trying again.',
      });
    }
  } else if (normalizedPath === '/api' || normalizedPath.startsWith('/api/')) {
    if (!checkBucket(generalRateLimitStore, ip, 200, 60 * 1000)) {
      return res.status(429).json({
        error: 'Rate limit reached. Please slow down requests.',
      });
    }
  }

  next();
}

/**
 * Constant-time token comparison using SHA-256 digests.
 */
function timingSafeTokenMatch(provided: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(provided).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

/**
 * 4. Administrative Authorization Guard (Least Privilege)
 * Accepts configured ADMIN_SECRET/ADMIN_KEY or a verified Firebase Admin ID token for owner email.
 */
export async function requireAdminAuthorization(req: Request, res: Response, next: NextFunction) {
  const bearerToken = extractBearerToken(req.headers['authorization']);
  const adminKeyHeader =
    req.headers['x-admin-key'] ||
    req.headers['x-admin-secret'] ||
    req.headers['x-api-key'];

  const headerSecret = extractHeaderSecret(adminKeyHeader);
  const providedToken = headerSecret || bearerToken;

  const allowedKeys = [serverConfig.adminSecret, serverConfig.adminKey].filter(Boolean);

  if (providedToken && allowedKeys.some((expected) => timingSafeTokenMatch(providedToken, expected))) {
    return next();
  }

  if (bearerToken) {
    try {
      const decoded = await adminAuth.verifyIdToken(bearerToken);
      if (decoded.email === ADMIN_OWNER_EMAIL && decoded.email_verified === true) {
        return next();
      }
    } catch {
      // Fall through to 403
    }
  }

  return res.status(403).json({
    success: false,
    error: 'Access denied. Administrative authorization required to view confidential records.',
  });
}

/**
 * 5. Recursive Input Sanitization
 */
function sanitizeValue(val: any): any {
  if (typeof val === 'string') {
    return val
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/\0/g, '');
  }
  if (Array.isArray(val)) {
    return val.map(sanitizeValue);
  }
  if (val !== null && typeof val === 'object') {
    const sanitizedObj: Record<string, any> = {};
    for (const [k, v] of Object.entries(val)) {
      sanitizedObj[k] = sanitizeValue(v);
    }
    return sanitizedObj;
  }
  return val;
}

export function payloadSanitizer(req: Request, res: Response, next: NextFunction) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  next();
}
