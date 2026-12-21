import dotenv from 'dotenv';

dotenv.config();

export const DEFAULT_SENDPULSE_BASE_URL = 'https://api.sendpulse.com';
export const DEFAULT_SENDPULSE_FROM_EMAIL = 'devtest@sendpulseemail.com';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PLACEHOLDER_KEY_PATTERN =
  /^(YOUR_SENDPULSE_API_KEY|SENDPULSE_API_KEY|PLACEHOLDER|CHANGEME|MY_SENDPULSE_API_KEY)$/i;

export type SendPulseErrorCode =
  | 'CONFIG_ERROR'
  | 'VALIDATION_ERROR'
  | 'AUTH_ERROR'
  | 'UNVERIFIED_SENDER'
  | 'RATE_LIMITED'
  | 'NETWORK_ERROR'
  | 'API_ERROR';

export class SendPulseApiError extends Error {
  public readonly status: number;
  public readonly code: SendPulseErrorCode;
  public readonly retryAfterSeconds?: number;
  public readonly details?: unknown;

  constructor(
    message: string,
    options: {
      status?: number;
      code: SendPulseErrorCode;
      retryAfterSeconds?: number;
      details?: unknown;
    }
  ) {
    super(message);
    this.name = 'SendPulseApiError';
    this.status = options.status ?? 0;
    this.code = options.code;
    this.retryAfterSeconds = options.retryAfterSeconds;
    this.details = options.details;
  }
}

export interface SendPulseConfig {
  apiKey: string;
  fromEmail: string;
  fromName?: string;
  baseUrl: string;
}

export interface SendPulseRecipient {
  email: string;
  name?: string;
}

export interface SendPulseEmailInput {
  to: string | SendPulseRecipient | Array<string | SendPulseRecipient>;
  subject: string;
  html?: string;
  text?: string;
  from?: {
    email?: string;
    name?: string;
  };
  replyTo?: string | SendPulseRecipient;
}

export interface SendPulseVerifyAuthResult {
  authenticated: true;
  status: number;
  user: Record<string, unknown>;
}

export interface SendPulseSendResult {
  success: true;
  status: number;
  id?: string;
  result: Record<string, unknown>;
}

function cleanSingleLine(value: string | undefined, maxLength = 256): string {
  if (!value) return '';
  return value.replace(/[\r\n\0]+/g, ' ').trim().slice(0, maxLength);
}

function normalizeEmail(value: string | undefined): string {
  if (!value) return '';
  return value.replace(/[\r\n\0\s]+/g, '').trim().slice(0, 254);
}

function normalizeBaseUrl(rawUrl: string | undefined): string {
  const candidate = (rawUrl || '').trim().replace(/\/+$/, '') || DEFAULT_SENDPULSE_BASE_URL;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new SendPulseApiError(
      'SENDPULSE_API_BASE_URL must be a valid https:// URL.',
      { code: 'CONFIG_ERROR' }
    );
  }

  const isLocalHost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocalHost)) {
    throw new SendPulseApiError(
      'SENDPULSE_API_BASE_URL must use the https:// protocol.',
      { code: 'CONFIG_ERROR' }
    );
  }

  return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
}

export function isSendPulseConfigured(): boolean {
  const rawKey = (process.env.SENDPULSE_API_KEY || '').trim();
  return Boolean(rawKey && !PLACEHOLDER_KEY_PATTERN.test(rawKey));
}

export function getSendPulseConfig(): SendPulseConfig {
  const apiKey = (process.env.SENDPULSE_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEY_PATTERN.test(apiKey)) {
    throw new SendPulseApiError(
      'Missing SENDPULSE_API_KEY environment variable. Set SENDPULSE_API_KEY before calling SendPulse.',
      { code: 'CONFIG_ERROR' }
    );
  }

  const rawFromEmail = process.env.SENDPULSE_API_FROM_EMAIL;
  const fromEmail = normalizeEmail(rawFromEmail) || DEFAULT_SENDPULSE_FROM_EMAIL;
  if (!EMAIL_PATTERN.test(fromEmail)) {
    throw new SendPulseApiError(
      'Invalid SENDPULSE_API_FROM_EMAIL address. Provide a verified sender email or omit it to use devtest@sendpulseemail.com on the SMTP Test plan.',
      { code: 'CONFIG_ERROR' }
    );
  }

  const fromName = cleanSingleLine(process.env.SENDPULSE_API_FROM_NAME, 120) || undefined;
  const baseUrl = normalizeBaseUrl(process.env.SENDPULSE_API_BASE_URL);

  return {
    apiKey,
    fromEmail,
    fromName,
    baseUrl,
  };
}

function parseRetryAfterSeconds(headerValue: string | null): number | undefined {
  if (!headerValue) return undefined;
  const trimmed = headerValue.trim();
  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed);
  }
  const retryDateMs = Date.parse(trimmed);
  if (!Number.isNaN(retryDateMs)) {
    return Math.max(1, Math.ceil((retryDateMs - Date.now()) / 1000));
  }
  return undefined;
}

function extractApiErrorMessage(parsed: unknown, fallbackText: string): string {
  if (parsed && typeof parsed === 'object') {
    const record = parsed as Record<string, unknown>;
    if (typeof record.message === 'string' && record.message.trim()) {
      return record.message.trim();
    }
    if (typeof record.error === 'string' && record.error.trim()) {
      return record.error.trim();
    }
    if (typeof record.error_description === 'string' && record.error_description.trim()) {
      return record.error_description.trim();
    }
    if (Array.isArray(record.errors) && record.errors.length > 0) {
      const first = record.errors[0];
      if (typeof first === 'string' && first.trim()) return first.trim();
      if (first && typeof first === 'object' && typeof (first as { message?: unknown }).message === 'string') {
        return String((first as { message: string }).message).trim();
      }
    }
  }
  return fallbackText.trim();
}

async function parseResponseBody(res: Response): Promise<{ parsed: unknown; rawText: string }> {
  const rawText = await res.text().catch(() => '');
  if (!rawText) return { parsed: null, rawText: '' };
  try {
    return { parsed: JSON.parse(rawText), rawText };
  } catch {
    return { parsed: null, rawText };
  }
}

function buildHttpError(res: Response, parsed: unknown, rawText: string): SendPulseApiError {
  const upstreamMessage = extractApiErrorMessage(parsed, rawText) || res.statusText || 'Unexpected API error';
  const retryAfterSeconds = parseRetryAfterSeconds(res.headers.get('retry-after'));

  if (res.status === 401 || res.status === 403) {
    return new SendPulseApiError(
      `SendPulse authentication failed (HTTP ${res.status}): ${upstreamMessage}. Verify SENDPULSE_API_KEY is valid and active.`,
      {
        status: res.status,
        code: 'AUTH_ERROR',
        details: parsed ?? rawText,
      }
    );
  }

  if (res.status === 422) {
    const isInvalidSender = /sender is not valid|unverified|sender/i.test(upstreamMessage);
    const hint = isInvalidSender
      ? ' Set SENDPULSE_API_FROM_EMAIL to your verified domain sender (devtest@sendpulseemail.com is active only on the SMTP Test plan and is removed once you verify your own domain).'
      : '';
    return new SendPulseApiError(
      `SendPulse rejected request (HTTP 422): ${upstreamMessage}.${hint}`,
      {
        status: res.status,
        code: isInvalidSender ? 'UNVERIFIED_SENDER' : 'VALIDATION_ERROR',
        details: parsed ?? rawText,
      }
    );
  }

  if (res.status === 429 || /rate limit|quota|too many requests/i.test(upstreamMessage)) {
    const retryNote = retryAfterSeconds ? ` Retry after ${retryAfterSeconds}s.` : '';
    return new SendPulseApiError(
      `SendPulse rate limit or sending quota reached (HTTP ${res.status}): ${upstreamMessage}.${retryNote}`,
      {
        status: res.status,
        code: 'RATE_LIMITED',
        retryAfterSeconds,
        details: parsed ?? rawText,
      }
    );
  }

  return new SendPulseApiError(
    `SendPulse API request failed (HTTP ${res.status}): ${upstreamMessage}`,
    {
      status: res.status,
      code: 'API_ERROR',
      details: parsed ?? rawText,
    }
  );
}

async function sendPulseRequest<T extends Record<string, unknown>>(
  path: string,
  init: { method: 'GET' | 'POST'; body?: unknown }
): Promise<{ status: number; data: T }> {
  const config = getSendPulseConfig();
  const url = `${config.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method: init.method,
      signal: AbortSignal.timeout(15000),
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        Accept: 'application/json',
        ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    throw new SendPulseApiError(
      `SendPulse network request failed: ${message}`,
      { code: 'NETWORK_ERROR' }
    );
  }

  const { parsed, rawText } = await parseResponseBody(res);
  if (!res.ok) {
    throw buildHttpError(res, parsed, rawText);
  }

  const data =
    parsed && typeof parsed === 'object'
      ? (parsed as T)
      : ({ raw: rawText } as unknown as T);

  return { status: res.status, data };
}

function normalizeSingleRecipient(
  item: string | SendPulseRecipient,
  fieldLabel = 'recipient'
): SendPulseRecipient {
  if (typeof item === 'string') {
    const trimmed = item.trim();
    const angleMatch = trimmed.match(/^(.*?)<([^<>]+)>$/);
    const email = normalizeEmail(angleMatch ? angleMatch[2] : trimmed);
    const parsedName = angleMatch ? cleanSingleLine(angleMatch[1].replace(/^["']|["']$/g, ''), 120) : '';
    if (!EMAIL_PATTERN.test(email)) {
      throw new SendPulseApiError(
        `Invalid ${fieldLabel} email address: "${item}"`,
        { code: 'VALIDATION_ERROR' }
      );
    }
    return parsedName ? { email, name: parsedName } : { email };
  }

  if (item && typeof item === 'object') {
    const email = normalizeEmail(item.email);
    if (!EMAIL_PATTERN.test(email)) {
      throw new SendPulseApiError(
        `Invalid ${fieldLabel} email address: "${item.email || ''}"`,
        { code: 'VALIDATION_ERROR' }
      );
    }
    const name = cleanSingleLine(item.name, 120);
    return name ? { email, name } : { email };
  }

  throw new SendPulseApiError(`Invalid ${fieldLabel} entry.`, {
    code: 'VALIDATION_ERROR',
  });
}

function normalizeRecipients(
  to: SendPulseEmailInput['to']
): SendPulseRecipient[] {
  const items = Array.isArray(to) ? to : [to];
  const normalized: SendPulseRecipient[] = [];

  for (const item of items) {
    if (item === undefined || item === null) continue;
    normalized.push(normalizeSingleRecipient(item, 'recipient'));
  }

  if (normalized.length === 0) {
    throw new SendPulseApiError(
      'At least one valid recipient email address is required in "to".',
      { code: 'VALIDATION_ERROR' }
    );
  }

  return normalized;
}

function isAlreadyBase64Html(candidate: string): boolean {
  const trimmed = candidate.trim();
  if (trimmed.length < 4 || trimmed.length % 4 !== 0) return false;
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(trimmed)) return false;

  try {
    const buf = Buffer.from(trimmed, 'base64');
    if (buf.toString('base64') !== trimmed) return false;
    const decoded = buf.toString('utf8');
    return /<[a-z!/][^>]*>/i.test(decoded);
  } catch {
    return false;
  }
}

function encodeHtmlForSendPulse(rawHtml: string): string {
  const trimmed = rawHtml.trim();
  if (isAlreadyBase64Html(trimmed)) {
    return trimmed;
  }
  return Buffer.from(rawHtml, 'utf8').toString('base64');
}

/**
 * Verifies SENDPULSE_API_KEY authentication against GET /user/info.
 */
export async function verifyAuth(): Promise<SendPulseVerifyAuthResult> {
  const { status, data } = await sendPulseRequest<Record<string, unknown>>('/user/info', {
    method: 'GET',
  });

  return {
    authenticated: true,
    status,
    user: data,
  };
}

/**
 * Sends a transactional email via POST /smtp/emails using Bearer authentication.
 */
export async function sendEmail(input: SendPulseEmailInput): Promise<SendPulseSendResult> {
  const config = getSendPulseConfig();

  const subject = cleanSingleLine(input.subject, 240);
  if (!subject) {
    throw new SendPulseApiError('Email "subject" is required.', {
      code: 'VALIDATION_ERROR',
    });
  }

  const html = typeof input.html === 'string' && input.html.trim() ? input.html : undefined;
  const text = typeof input.text === 'string' && input.text.trim() ? input.text : undefined;
  if (!html && !text) {
    throw new SendPulseApiError(
      'At least one of "html" or "text" body content is required.',
      { code: 'VALIDATION_ERROR' }
    );
  }

  const fromEmail = normalizeEmail(input.from?.email) || config.fromEmail;
  if (!EMAIL_PATTERN.test(fromEmail)) {
    throw new SendPulseApiError(
      `Invalid sender email address: "${fromEmail}".`,
      { code: 'VALIDATION_ERROR' }
    );
  }
  const fromName = cleanSingleLine(input.from?.name, 120) || config.fromName;
  const to = normalizeRecipients(input.to);
  const encodedHtml = html ? encodeHtmlForSendPulse(html) : undefined;
  const hasReplyTo =
    typeof input.replyTo === 'string'
      ? input.replyTo.trim().length > 0
      : Boolean(input.replyTo);
  const replyTo =
    hasReplyTo && input.replyTo ? normalizeSingleRecipient(input.replyTo, 'reply_to') : undefined;

  const payload = {
    email: {
      subject,
      ...(encodedHtml ? { html: encodedHtml } : {}),
      ...(text ? { text } : {}),
      from: fromName ? { email: fromEmail, name: fromName } : { email: fromEmail },
      to,
      ...(replyTo ? { reply_to: replyTo } : {}),
    },
  };

  const { status, data } = await sendPulseRequest<Record<string, unknown>>('/smtp/emails', {
    method: 'POST',
    body: payload,
  });

  return {
    success: true,
    status,
    id: typeof data.id === 'string' ? data.id : undefined,
    result: data,
  };
}
