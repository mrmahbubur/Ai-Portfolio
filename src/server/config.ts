import crypto from 'crypto';
import dotenv from 'dotenv';
import {
  buildSqlConnectionUrl,
  normalizeDatabaseUrl,
  parseSqlSslMode,
  resolvePgSslOption,
  type SqlSslMode,
} from '../db/connectionConfig.ts';

export {
  buildSqlConnectionUrl,
  normalizeDatabaseUrl,
  parseSqlSslMode,
  resolvePgSslOption,
  type SqlSslMode,
};

dotenv.config();

export function parseServerPort(rawValue: string | undefined, fallback = 3000): number {
  const trimmed = (rawValue ?? '').trim();
  if (!/^[1-9]\d{0,4}$/.test(trimmed)) {
    return fallback;
  }
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed >= 1 && parsed <= 65535 ? parsed : fallback;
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
