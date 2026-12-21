import crypto from 'crypto';
import dotenv from 'dotenv';
import { normalizeDatabaseUrl, parseSqlSslMode } from '../db/connectionConfig.ts';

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

function sanitizeGmailAppPassword(raw: string | undefined): string {
  const cleaned = (raw || '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/\s+/g, '');
  if (!cleaned) return '';
  if (/^(MY_GMAIL_APP_PASSWORD|YOUR_APP_PASSWORD|YOUR_GMAIL_APP_PASSWORD|PLACEHOLDER|CHANGEME)$/i.test(cleaned)) {
    return '';
  }
  return cleaned;
}

function sanitizeEnvEmail(raw: string | undefined, fallback: string): string {
  const cleaned = (raw || '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/\s+/g, '');
  return cleaned || fallback;
}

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
  gmailUser: sanitizeEnvEmail(process.env.GMAIL_USER || process.env.SMTP_USER, 'mr216873@gmail.com'),
  gmailAppPassword: sanitizeGmailAppPassword(
    process.env.GMAIL_APP_PASSWORD ||
      process.env.SMTP_PASS ||
      process.env.GMAIL_PASSWORD
  ),
  gmailRecipient: sanitizeEnvEmail(
    process.env.GMAIL_RECIPIENT || process.env.GMAIL_USER || process.env.SMTP_USER,
    'mr216873@gmail.com'
  ),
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
  personaApiKey: (process.env.PERSONA_API_KEY || '').trim(),
  personaTemplateId: (process.env.PERSONA_TEMPLATE_ID || '').trim(),
  personaEnvironmentId: (process.env.PERSONA_ENVIRONMENT_ID || '').trim(),
  sendpulseApiKey: (process.env.SENDPULSE_API_KEY || '').trim(),
  sendpulseFromEmail: sanitizeEnvEmail(
    process.env.SENDPULSE_API_FROM_EMAIL,
    'devtest@sendpulseemail.com'
  ),
  sendpulseFromName: (process.env.SENDPULSE_API_FROM_NAME || '').trim(),
  sendpulseBaseUrl: (
    (process.env.SENDPULSE_API_BASE_URL || '').trim().replace(/\/+$/, '') ||
    'https://api.sendpulse.com'
  ),
  sendpulseClientId: (process.env.SENDPULSE_CLIENT_ID || '').trim(),
  sendpulseClientSecret: (process.env.SENDPULSE_CLIENT_SECRET || '').trim(),
  sendpulseMcpUrl: (
    (process.env.SENDPULSE_MCP_URL || '').trim() || 'https://mcp.sendpulse.com/mcp'
  ),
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

export function isPersonaConfigured(): boolean {
  return Boolean(
    serverConfig.personaApiKey &&
      serverConfig.personaTemplateId &&
      !/^(YOUR_|PLACEHOLDER|MY_)/i.test(serverConfig.personaApiKey)
  );
}

export function isSqlConfigured(): boolean {
  return Boolean(serverConfig.databaseUrl || (serverConfig.sqlHost && serverConfig.sqlDbName));
}

export function isSendPulseConfigured(): boolean {
  return Boolean(
    serverConfig.sendpulseApiKey &&
      !/^(YOUR_SENDPULSE_API_KEY|SENDPULSE_API_KEY|PLACEHOLDER|CHANGEME|MY_SENDPULSE_API_KEY)$/i.test(
        serverConfig.sendpulseApiKey
      )
  );
}

export function isSendPulseMcpConfigured(): boolean {
  const placeholder =
    /^(YOUR_CLIENT_ID|YOUR_CLIENT_SECRET|SENDPULSE_CLIENT_ID|SENDPULSE_CLIENT_SECRET|PLACEHOLDER|CHANGEME|MY_CLIENT_ID|MY_CLIENT_SECRET)$/i;
  return Boolean(
    serverConfig.sendpulseClientId &&
      serverConfig.sendpulseClientSecret &&
      !placeholder.test(serverConfig.sendpulseClientId) &&
      !placeholder.test(serverConfig.sendpulseClientSecret)
  );
}
