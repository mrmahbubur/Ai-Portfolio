import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { serverConfig } from './config.ts';

export interface UserAccountRecord {
  uid: string;
  email: string;
  displayName: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
  updatedAt: string;
  receivePlatformUpdates: boolean;
  receiveBlogUpdates: boolean;
  emailVerified: boolean;
}

export interface PublicUserAccount {
  uid: string;
  email: string;
  displayName: string;
  createdAt: string;
  updatedAt: string;
  receivePlatformUpdates: boolean;
  receiveBlogUpdates: boolean;
  emailVerified: boolean;
}

export interface AccountSuccessResult {
  success: true;
  user: PublicUserAccount;
  error?: undefined;
}

export interface AccountErrorResult {
  success: false;
  error: string;
  user?: undefined;
}

export type AccountResult = AccountSuccessResult | AccountErrorResult;

const ACCOUNTS_FILE = path.join(process.cwd(), 'data', 'accounts.json');

let accountsCache: UserAccountRecord[] = [];

// Initialize data directory and load existing accounts
function ensureAccountsFile() {
  try {
    const dataDir = path.dirname(ACCOUNTS_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (fs.existsSync(ACCOUNTS_FILE)) {
      const content = fs.readFileSync(ACCOUNTS_FILE, 'utf-8');
      accountsCache = JSON.parse(content);
    } else {
      accountsCache = [];
      fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(accountsCache, null, 2), 'utf-8');
    }
  } catch (err) {
    console.warn('[Accounts] Could not read accounts.json, using in-memory cache:', err);
  }
}

ensureAccountsFile();

function persistAccounts() {
  try {
    const dataDir = path.dirname(ACCOUNTS_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(accountsCache, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[Accounts] Failed to write accounts.json to disk:', err);
  }
}

// Password hashing helper (scrypt for new accounts, backwards-compatible PBKDF2 verification)
function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const generatedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, generatedSalt, 64).toString('hex');
  return { hash: `scrypt:${derived}`, salt: generatedSalt };
}

function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  if (!storedHash || !salt) return false;
  if (storedHash.startsWith('scrypt:')) {
    const expectedHex = storedHash.slice('scrypt:'.length);
    const derivedHex = crypto.scryptSync(password, salt, 64).toString('hex');
    const a = Buffer.from(expectedHex, 'hex');
    const b = Buffer.from(derivedHex, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  const legacyHash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  const a = Buffer.from(storedHash, 'hex');
  const b = Buffer.from(legacyHash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

interface ActiveSessionRecord {
  uid: string;
  issuedAt: number;
  expiresAt: number;
}

const activeSessionRegistry = new Map<string, ActiveSessionRecord>();
const revokedSessionRegistry = new Map<string, number>();

function pruneExpiredSessions(now = Date.now()): void {
  for (const [jti, session] of activeSessionRegistry.entries()) {
    if (now >= session.expiresAt) {
      activeSessionRegistry.delete(jti);
    }
  }
  for (const [jti, exp] of revokedSessionRegistry.entries()) {
    if (now >= exp) {
      revokedSessionRegistry.delete(jti);
    }
  }
}

setInterval(() => pruneExpiredSessions(), 10 * 60 * 1000).unref?.();

export function issueAccountSessionToken(uid: string, ttlMs = 7 * 24 * 60 * 60 * 1000): string {
  const now = Date.now();
  pruneExpiredSessions(now);
  const jti = crypto.randomBytes(16).toString('hex');
  const exp = now + ttlMs;
  const payloadObj = {
    uid,
    jti,
    iat: now,
    exp,
  };
  activeSessionRegistry.set(jti, { uid, issuedAt: now, expiresAt: exp });

  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', serverConfig.sessionSecret)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifyAccountSessionToken(
  token: string
): { uid: string; jti?: string; expiresAt: number } | null {
  if (!token || typeof token !== 'string') return null;
  const trimmed = token.trim();
  if (!trimmed || trimmed.length > 4096) return null;
  const parts = trimmed.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, providedSig] = parts;
  if (
    !payloadB64 ||
    !providedSig ||
    !/^[A-Za-z0-9_-]+$/.test(payloadB64) ||
    !/^[A-Za-z0-9_-]+$/.test(providedSig)
  ) {
    return null;
  }
  const expectedSig = crypto
    .createHmac('sha256', serverConfig.sessionSecret)
    .update(payloadB64)
    .digest('base64url');
  const a = Buffer.from(providedSig, 'utf-8');
  const b = Buffer.from(expectedSig, 'utf-8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      uid?: unknown;
      jti?: unknown;
      iat?: unknown;
      exp?: unknown;
    };
    const now = Date.now();
    if (
      typeof parsed.uid !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(parsed.uid) ||
      typeof parsed.exp !== 'number' ||
      !Number.isFinite(parsed.exp) ||
      parsed.exp <= now
    ) {
      return null;
    }
    if (
      parsed.iat !== undefined &&
      (typeof parsed.iat !== 'number' || !Number.isFinite(parsed.iat) || parsed.iat > now + 60_000)
    ) {
      return null;
    }
    const jti = typeof parsed.jti === 'string' && /^[a-f0-9]{16,64}$/i.test(parsed.jti) ? parsed.jti : undefined;
    if (parsed.jti !== undefined && !jti) {
      return null;
    }
    if (jti && revokedSessionRegistry.has(jti)) {
      return null;
    }
    // Ensure referenced account still exists on server
    if (!findAccountByUid(parsed.uid)) {
      return null;
    }
    return { uid: parsed.uid, jti, expiresAt: parsed.exp };
  } catch {
    return null;
  }
}

export function revokeAccountSessionToken(token: string | null | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const verified = verifyAccountSessionToken(token);
  if (!verified || !verified.jti) return false;
  activeSessionRegistry.delete(verified.jti);
  revokedSessionRegistry.set(verified.jti, verified.expiresAt);
  return true;
}

export function getActiveSessionsCount(): number {
  pruneExpiredSessions();
  return activeSessionRegistry.size;
}

export function toPublicUser(account: UserAccountRecord): PublicUserAccount {
  return {
    uid: account.uid,
    email: account.email,
    displayName: account.displayName,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
    receivePlatformUpdates: account.receivePlatformUpdates,
    receiveBlogUpdates: account.receiveBlogUpdates,
    emailVerified: account.emailVerified,
  };
}

export function findAccountByEmail(email: string): UserAccountRecord | undefined {
  const normalized = email.trim().toLowerCase();
  return accountsCache.find((acc) => acc.email.toLowerCase() === normalized);
}

export function findAccountByUid(uid: string): UserAccountRecord | undefined {
  return accountsCache.find((acc) => acc.uid === uid);
}

export function createAccount(params: {
  email: string;
  password: string;
  displayName?: string;
  receivePlatformUpdates?: boolean;
  receiveBlogUpdates?: boolean;
}): AccountResult {
  const normalizedEmail = params.email.trim().toLowerCase();

  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return { success: false, error: 'A valid email address is required.' };
  }

  if (!params.password || params.password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters.' };
  }

  if (findAccountByEmail(normalizedEmail)) {
    return { success: false, error: 'An account with this email address already exists. Please sign in instead.' };
  }

  const { hash, salt } = hashPassword(params.password);
  const uid = 'usr_' + crypto.randomBytes(8).toString('hex');
  const now = new Date().toISOString();

  const newAccount: UserAccountRecord = {
    uid,
    email: normalizedEmail,
    displayName: (params.displayName && params.displayName.trim()) || normalizedEmail.split('@')[0],
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: now,
    updatedAt: now,
    receivePlatformUpdates: params.receivePlatformUpdates ?? true,
    receiveBlogUpdates: params.receiveBlogUpdates ?? true,
    emailVerified: false,
  };

  accountsCache.push(newAccount);
  persistAccounts();

  return { success: true, user: toPublicUser(newAccount) };
}

export function authenticateAccount(
  email: string,
  password: string
): AccountResult {
  const normalizedEmail = email.trim().toLowerCase();
  const account = findAccountByEmail(normalizedEmail);

  if (!account) {
    return {
      success: false,
      error: 'Invalid email or password. If you have not created an account yet, please switch to Sign Up.',
    };
  }

  const isValid = verifyPassword(password, account.passwordHash, account.passwordSalt);
  if (!isValid) {
    return {
      success: false,
      error: 'Invalid email or password. Please verify your password or reset it.',
    };
  }

  return { success: true, user: toPublicUser(account) };
}

export function updateAccountProfile(
  uid: string,
  updates: {
    displayName?: string;
    receivePlatformUpdates?: boolean;
    receiveBlogUpdates?: boolean;
  }
): AccountResult {
  const account = findAccountByUid(uid);
  if (!account) {
    return { success: false, error: 'User account not found.' };
  }

  if (updates.displayName !== undefined) {
    account.displayName = updates.displayName.trim() || account.displayName;
  }
  if (updates.receivePlatformUpdates !== undefined) {
    account.receivePlatformUpdates = updates.receivePlatformUpdates;
  }
  if (updates.receiveBlogUpdates !== undefined) {
    account.receiveBlogUpdates = updates.receiveBlogUpdates;
  }
  account.updatedAt = new Date().toISOString();

  persistAccounts();
  return { success: true, user: toPublicUser(account) };
}

export function getAllAccountsCount(): number {
  return accountsCache.length;
}
