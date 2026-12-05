const MAX_BEARER_TOKEN_LENGTH = 8192;
const MAX_SIGNED_TOKEN_LENGTH = 4096;
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;
export const SAFE_UID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

/**
 * Validate safe account UID format.
 */
export function isValidUid(uid: unknown): uid is string {
  return typeof uid === 'string' && SAFE_UID_PATTERN.test(uid);
}

/**
 * Validate printable non-whitespace ASCII token format with bounded length.
 */
export function isValidTokenFormat(token: unknown, maxLength = MAX_BEARER_TOKEN_LENGTH): token is string {
  if (typeof token !== 'string') return false;
  if (!token || token.length > maxLength) return false;
  return !/[^\x21-\x7E]/.test(token);
}

/**
 * Extract a valid Bearer token from an Authorization header with strict scheme,
 * whitespace, character, and length bounds.
 */
export function extractBearerToken(authHeader: unknown): string {
  if (typeof authHeader !== 'string' || Array.isArray(authHeader)) return '';
  const trimmed = authHeader.trim();
  const match = /^Bearer\s+([^\s]+)$/i.exec(trimmed);
  if (!match) return '';
  const token = match[1];
  return isValidTokenFormat(token, MAX_BEARER_TOKEN_LENGTH) ? token : '';
}

/**
 * Validate raw API / admin header secrets with strict printable ASCII and length guards.
 */
export function extractHeaderSecret(headerValue: unknown): string {
  if (typeof headerValue !== 'string' || Array.isArray(headerValue)) return '';
  const trimmed = headerValue.trim();
  return isValidTokenFormat(trimmed, MAX_BEARER_TOKEN_LENGTH) ? trimmed : '';
}

/**
 * Parse and validate a `<payloadB64>.<signature>` signed token before cryptographic checks.
 */
export function parseSignedTokenParts(
  token: unknown,
  maxLength = MAX_SIGNED_TOKEN_LENGTH
): { payloadB64: string; signature: string } | null {
  if (typeof token !== 'string' || Array.isArray(token)) return null;
  const trimmed = token.trim();
  if (!isValidTokenFormat(trimmed, maxLength)) return null;
  const parts = trimmed.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, signature] = parts;
  if (
    !payloadB64 ||
    !signature ||
    !BASE64URL_PATTERN.test(payloadB64) ||
    !BASE64URL_PATTERN.test(signature)
  ) {
    return null;
  }
  return { payloadB64, signature };
}
