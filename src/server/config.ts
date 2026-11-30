import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

export function parseServerPort(rawValue: string | undefined, fallback = 3000): number {
  const trimmed = (rawValue ?? '').trim();
  if (!/^[1-9]\d{0,4}$/.test(trimmed)) {
    return fallback;
  }
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed >= 1 && parsed <= 65535 ? parsed : fallback;
}

export type SqlSslMode = '' | 'disable' | 'allow' | 'prefer' | 'require' | 'verify-full' | 'no-verify';

export function parseSqlSslMode(rawValue: string | undefined): SqlSslMode {
  const normalized = (rawValue ?? '').trim().toLowerCase();
  if (!normalized) return '';
  if (['0', 'false', 'no', 'off', 'disable'].includes(normalized)) return 'disable';
  if (['1', 'true', 'yes', 'on', 'require'].includes(normalized)) return 'require';
  if (normalized === 'verify-full' || normalized === 'prefer' || normalized === 'allow' || normalized === 'no-verify') {
    return normalized;
  }
  return '';
}

export function normalizeDatabaseUrl(rawValue: string | undefined): string {
  const trimmed = (rawValue ?? '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export function buildSqlConnectionUrl(rawUrl: string, sslModeOverride?: SqlSslMode): string {
  const normalized = normalizeDatabaseUrl(rawUrl);
  if (!normalized) return '';
  const parsed = new URL(normalized);
  const effectiveOverride = sslModeOverride ?? serverConfig.sqlSslMode;

  if (effectiveOverride === 'disable') {
    parsed.searchParams.set('sslmode', 'disable');
  } else if (effectiveOverride && !parsed.searchParams.has('sslmode')) {
    parsed.searchParams.set('sslmode', effectiveOverride);
  }
  return parsed.toString();
}

export function resolvePgSslOption(
  databaseUrl?: string,
  sslModeOverride?: SqlSslMode
): false | { rejectUnauthorized: boolean } | undefined {
  const effectiveOverride = sslModeOverride ?? serverConfig.sqlSslMode;
  let urlSslMode: SqlSslMode = '';
  if (databaseUrl) {
    try {
      urlSslMode = parseSqlSslMode(new URL(databaseUrl).searchParams.get('sslmode') ?? undefined);
    } catch {
      urlSslMode = '';
    }
  }

  const resolvedMode = effectiveOverride || urlSslMode;
  if (resolvedMode === 'disable') return false;
  if (resolvedMode === 'verify-full') return { rejectUnauthorized: true };
  if (resolvedMode === 'require' || resolvedMode === 'prefer' || resolvedMode === 'allow' || resolvedMode === 'no-verify') {
    return { rejectUnauthorized: false };
  }
  return undefined;
}

const RUNTIME_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

const rawNodeEnv = (process.env.NODE_ENV || 'development').trim().toLowerCase();
const parsedSqlSslMode = parseSqlSslMode(process.env.SQL_SSL);

export const serverConfig = {
  nodeEnv: rawNodeEnv,
  isProduction: rawNodeEnv === 'production',
  port: parseServerPort(process.env.PORT, 3000),
  appUrl: (process.env.APP_URL || '').trim(),
  renderExternalUrl: (process.env.RENDER_EXTERNAL_URL || '').trim(),
  sharedAppUrl: (process.env.SHARED_APP_URL || '').trim(),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  gravatarApiKey: (
    process.env.GRAVATAR_API_KEY ||
    process.env.GRAVATAR_ACCESS_TOKEN ||
    process.env.GRAVATAR_BEARER_TOKEN ||
    ''
  ).trim(),
  gmailUser: (process.env.GMAIL_USER || process.env.SMTP_USER || 'mr216873@gmail.com').trim(),
  gmailAppPassword: (
    process.env.GMAIL_APP_PASSWORD ||
    process.env.SMTP_PASS ||
    process.env.GMAIL_PASSWORD ||
    ''
  )
    .trim()
    .replace(/\s+/g, ''),
  gmailRecipient: (process.env.GMAIL_RECIPIENT || process.env.GMAIL_USER || 'mr216873@gmail.com').trim(),
  adminSecret: (process.env.ADMIN_SECRET || '').trim(),
  adminKey: (process.env.ADMIN_KEY || '').trim(),
  sessionSecret: (
    process.env.SESSION_SECRET ||
    process.env.BIOMETRIC_TOKEN_SECRET ||
    RUNTIME_FALLBACK_SECRET
  ).trim(),
  biometricTokenSecret: (
    process.env.BIOMETRIC_TOKEN_SECRET ||
    process.env.SESSION_SECRET ||
    RUNTIME_FALLBACK_SECRET
  ).trim(),
  databaseUrl: normalizeDatabaseUrl(process.env.DATABASE_URL),
  sqlHost: (process.env.SQL_HOST || '').trim(),
  sqlPort: parseServerPort(process.env.SQL_PORT, 5432),
  sqlSsl: parsedSqlSslMode !== '' && parsedSqlSslMode !== 'disable',
  sqlSslMode: parsedSqlSslMode,
  sqlDbName: (process.env.SQL_DB_NAME || '').trim(),
  sqlUser: (process.env.SQL_USER || '').trim(),
  sqlPassword: (process.env.SQL_PASSWORD || '').trim(),
  sqlAdminUser: (process.env.SQL_ADMIN_USER || '').trim(),
  sqlAdminPassword: (process.env.SQL_ADMIN_PASSWORD || '').trim(),
} as const;

export function hasValidGeminiKey(): boolean {
  return Boolean(serverConfig.geminiApiKey && serverConfig.geminiApiKey !== 'MY_GEMINI_API_KEY');
}

export function isSqlConfigured(): boolean {
  return Boolean(serverConfig.databaseUrl || (serverConfig.sqlHost && serverConfig.sqlDbName));
}
