const MAX_BEARER_TOKEN_LENGTH = 8192;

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
  if (!token || token.length > MAX_BEARER_TOKEN_LENGTH) return '';
  if (/[\u0000-\u001F\u007F]/.test(token)) return '';
  return token;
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
