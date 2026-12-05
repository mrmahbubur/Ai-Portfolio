import type { PoolConfig } from 'pg';

export type SqlSslMode = '' | 'disable' | 'allow' | 'prefer' | 'require' | 'verify-full' | 'no-verify';

export interface SqlConnectionInput {
  databaseUrl?: string;
  sqlHost?: string;
  sqlPort?: number;
  sqlDbName?: string;
  sqlUser?: string;
  sqlPassword?: string;
  sqlAdminUser?: string;
  sqlAdminPassword?: string;
  sqlSslMode?: SqlSslMode;
}

export function parseSqlSslMode(rawValue: string | undefined): SqlSslMode {
  const normalized = (rawValue ?? '').trim().toLowerCase();
  if (!normalized) return '';
  if (['0', 'false', 'no', 'off', 'disable'].includes(normalized)) return 'disable';
  if (['1', 'true', 'yes', 'on', 'require'].includes(normalized)) return 'require';
  if (
    normalized === 'verify-full' ||
    normalized === 'prefer' ||
    normalized === 'allow' ||
    normalized === 'no-verify'
  ) {
    return normalized;
  }
  return '';
}

export function normalizeDatabaseUrl(rawValue: string | undefined): string {
  const trimmed = (rawValue ?? '').trim();
  if (!trimmed || trimmed.length > 4096 || /[\u0000-\u001F\u007F\s]/.test(trimmed)) {
    return '';
  }
  try {
    const parsed = new URL(trimmed);
    if ((parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') || !parsed.hostname) {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export function resolveSqlPort(port: number | undefined, fallback = 5432): number {
  return typeof port === 'number' && Number.isSafeInteger(port) && port >= 1 && port <= 65535
    ? port
    : fallback;
}

export function buildSqlConnectionUrl(rawUrl: string, sslModeOverride: SqlSslMode = ''): string {
  const normalized = normalizeDatabaseUrl(rawUrl);
  if (!normalized) return '';
  const parsed = new URL(normalized);

  if (sslModeOverride === 'disable') {
    parsed.searchParams.set('sslmode', 'disable');
  } else if (sslModeOverride && !parsed.searchParams.has('sslmode')) {
    parsed.searchParams.set('sslmode', sslModeOverride);
  }
  return parsed.toString();
}

export function resolvePgSslOption(
  databaseUrl?: string,
  sslModeOverride: SqlSslMode = ''
): false | { rejectUnauthorized: boolean } | undefined {
  let urlSslMode: SqlSslMode = '';
  if (databaseUrl) {
    try {
      urlSslMode = parseSqlSslMode(new URL(databaseUrl).searchParams.get('sslmode') ?? undefined);
    } catch {
      urlSslMode = '';
    }
  }

  const resolvedMode = sslModeOverride || urlSslMode;
  if (resolvedMode === 'disable') return false;
  if (resolvedMode === 'verify-full') return { rejectUnauthorized: true };
  if (
    resolvedMode === 'require' ||
    resolvedMode === 'prefer' ||
    resolvedMode === 'allow' ||
    resolvedMode === 'no-verify'
  ) {
    return { rejectUnauthorized: false };
  }
  return undefined;
}

export function resolvePgPoolConfig(input: SqlConnectionInput): PoolConfig {
  const sslModeOverride = input.sqlSslMode ?? '';
  const connectionString = input.databaseUrl
    ? buildSqlConnectionUrl(input.databaseUrl, sslModeOverride)
    : '';
  const ssl = resolvePgSslOption(connectionString, sslModeOverride);

  if (connectionString) {
    return {
      connectionString,
      ssl,
      max: 10,
      connectionTimeoutMillis: 15000,
    };
  }

  return {
    host: input.sqlHost || '',
    port: resolveSqlPort(input.sqlPort, 5432),
    user: input.sqlUser || '',
    password: input.sqlPassword || '',
    database: input.sqlDbName || '',
    ssl,
    max: 10,
    connectionTimeoutMillis: 15000,
  };
}

export function resolveDrizzleDbCredentials(
  input: SqlConnectionInput
):
  | { url: string }
  | {
      host: string;
      port: number;
      user: string;
      password: string;
      database: string;
      ssl: false | { rejectUnauthorized: boolean };
    } {
  const sslModeOverride = input.sqlSslMode ?? '';
  const normalizedUrl = input.databaseUrl
    ? buildSqlConnectionUrl(input.databaseUrl, sslModeOverride)
    : '';

  if (normalizedUrl) {
    return { url: normalizedUrl };
  }

  const host = (input.sqlHost || '').trim();
  const database = (input.sqlDbName || '').trim();
  const user = (input.sqlAdminUser || input.sqlUser || '').trim();
  const password = (input.sqlAdminPassword || input.sqlPassword || '').trim();

  if (!host) {
    throw new Error('DATABASE_URL or SQL_HOST must be set in environment variables.');
  }
  if (!database) {
    throw new Error('SQL_DB_NAME must be set in environment variables.');
  }
  if (!user) {
    throw new Error('SQL_ADMIN_USER or SQL_USER must be set in environment variables.');
  }
  if (!password) {
    throw new Error('SQL_ADMIN_PASSWORD or SQL_PASSWORD must be set in environment variables.');
  }

  return {
    host,
    port: resolveSqlPort(input.sqlPort, 5432),
    user,
    password,
    database,
    ssl: resolvePgSslOption(undefined, sslModeOverride) ?? false,
  };
}
