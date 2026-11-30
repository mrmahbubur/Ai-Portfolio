const MAX_BEARER_TOKEN_LENGTH = 8192;
const MAX_SIGNED_TOKEN_LENGTH = 4096;
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;

/**
 * Validate printable ASCII token format with bounded length.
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
  if (typeof authHeader !== 'string') return '';
  const trimmed = authHeader.trim();
  const match = /^Bearer\s+([^\s]+)$/i.exec(trimmed);
  if (!match) return '';
  const token = match[1];
  return isValidTokenFormat(token, MAX_BEARER_TOKEN_LENGTH) ? token : '';
}

/**
 * Validate raw API / admin header secrets with control-character and length guards.
 */
export function extractHeaderSecret(headerValue: unknown): string {
  if (typeof headerValue !== 'string') return '';
  const trimmed = headerValue.trim();
  if (!trimmed || trimmed.length > MAX_BEARER_TOKEN_LENGTH) return '';
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return '';
  return trimmed;
}

/**
 * Parse and validate a `<payloadB64>.<signature>` signed token before cryptographic checks.
 */
export function parseSignedTokenParts(
  token: unknown,
  maxLength = MAX_SIGNED_TOKEN_LENGTH
): { payloadB64: string; signature: string } | null {
  if (typeof token !== 'string') return null;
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
