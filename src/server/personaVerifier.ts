import crypto from 'crypto';
import { isPersonaConfigured, serverConfig } from './config.ts';

const PERSONA_API_BASE = 'https://withpersona.com/api/v1';
const PERSONA_API_VERSION = '2023-01-05';
const PERSONA_INQUIRY_ID_PATTERN = /^inq_[A-Za-z0-9_-]{4,128}$/;
const PERSONA_VERIFIED_STATUSES = new Set(['completed', 'approved']);

export interface PersonaPublicConfig {
  personaConfigured: boolean;
  templateId: string | null;
  environmentId: string | null;
  mode: 'persona_official' | 'persona_automatic_vision';
}

export function getPersonaPublicConfig(): PersonaPublicConfig {
  const configured = isPersonaConfigured();
  return {
    personaConfigured: configured,
    templateId: configured ? serverConfig.personaTemplateId : null,
    environmentId: configured && serverConfig.personaEnvironmentId ? serverConfig.personaEnvironmentId : null,
    mode: configured ? 'persona_official' : 'persona_automatic_vision',
  };
}

export async function createPersonaInquirySession(referenceId?: string): Promise<{
  inquiryId: string;
  sessionToken: string | null;
  status: string;
}> {
  if (!isPersonaConfigured()) {
    throw new Error('Persona Identity API credentials are not configured.');
  }

  const safeRef =
    typeof referenceId === 'string' && /^[A-Za-z0-9._-]{3,128}$/.test(referenceId.trim())
      ? referenceId.trim()
      : `MRS-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

  const createRes = await fetch(`${PERSONA_API_BASE}/inquiries`, {
    method: 'POST',
    signal: AbortSignal.timeout(12000),
    headers: {
      Authorization: `Bearer ${serverConfig.personaApiKey}`,
      'Persona-Version': PERSONA_API_VERSION,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      data: {
        attributes: {
          'inquiry-template-id': serverConfig.personaTemplateId,
          'reference-id': safeRef,
        },
      },
    }),
  });

  const createJson = (await createRes.json().catch(() => null)) as {
    data?: { id?: string; attributes?: { status?: string } };
    errors?: Array<{ detail?: string; title?: string }>;
  } | null;

  const inquiryId = createJson?.data?.id;
  if (!createRes.ok || !inquiryId || !PERSONA_INQUIRY_ID_PATTERN.test(inquiryId)) {
    const errMsg =
      createJson?.errors?.[0]?.detail ||
      createJson?.errors?.[0]?.title ||
      `Persona inquiry creation failed (${createRes.status}).`;
    throw new Error(errMsg);
  }

  // Request a short-lived client session token to resume safely in Embedded Flow
  let sessionToken: string | null = null;
  const resumeRes = await fetch(
    `${PERSONA_API_BASE}/inquiries/${encodeURIComponent(inquiryId)}/resume`,
    {
      method: 'POST',
      signal: AbortSignal.timeout(12000),
      headers: {
        Authorization: `Bearer ${serverConfig.personaApiKey}`,
        'Persona-Version': PERSONA_API_VERSION,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    }
  );
  if (resumeRes.ok) {
    const resumeJson = (await resumeRes.json().catch(() => null)) as {
      meta?: { 'session-token'?: string };
    } | null;
    sessionToken = resumeJson?.meta?.['session-token'] || null;
  }

  return {
    inquiryId,
    sessionToken,
    status: String(createJson?.data?.attributes?.status || 'created'),
  };
}

export async function verifyPersonaInquiryStatus(inquiryId: string): Promise<{
  verified: boolean;
  inquiryId: string;
  status: string;
  confidence: number;
  reason: string;
}> {
  const cleanId = typeof inquiryId === 'string' ? inquiryId.trim() : '';
  if (!PERSONA_INQUIRY_ID_PATTERN.test(cleanId)) {
    return {
      verified: false,
      inquiryId: '',
      status: 'invalid',
      confidence: 0,
      reason: 'Invalid Persona inquiry identifier.',
    };
  }

  if (!isPersonaConfigured()) {
    return {
      verified: false,
      inquiryId: cleanId,
      status: 'unconfigured',
      confidence: 0,
      reason: 'Persona Identity API is not configured on the server.',
    };
  }

  const res = await fetch(`${PERSONA_API_BASE}/inquiries/${encodeURIComponent(cleanId)}`, {
    method: 'GET',
    signal: AbortSignal.timeout(12000),
    headers: {
      Authorization: `Bearer ${serverConfig.personaApiKey}`,
      'Persona-Version': PERSONA_API_VERSION,
      Accept: 'application/json',
    },
  });

  const payload = (await res.json().catch(() => null)) as {
    data?: { id?: string; attributes?: { status?: string } };
    errors?: Array<{ detail?: string; title?: string }>;
  } | null;

  if (!res.ok || !payload?.data) {
    const errMsg =
      payload?.errors?.[0]?.detail ||
      payload?.errors?.[0]?.title ||
      'Unable to confirm Persona verification status.';
    return {
      verified: false,
      inquiryId: cleanId,
      status: 'error',
      confidence: 0,
      reason: errMsg,
    };
  }

  const status = String(payload.data.attributes?.status || 'unknown').toLowerCase();
  const isVerified = PERSONA_VERIFIED_STATUSES.has(status);

  return {
    verified: isVerified,
    inquiryId: cleanId,
    status,
    confidence: isVerified ? 99 : 0,
    reason: isVerified
      ? `Persona automatic biometric verification confirmed (${status}).`
      : `Persona inquiry is in "${status}" state and has not passed verification.`,
  };
}
