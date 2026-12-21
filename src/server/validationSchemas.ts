import { z } from 'zod';

const SAFE_UID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export const inquirySchema = z.object({
  name: z.string().trim().min(1, 'Valid name is required.').max(200, 'Name is too long.'),
  email: z.string().trim().max(128, 'Email is too long.').optional(),
  note: z.string().trim().min(1, 'Message note is required.').max(4000, 'Message is too long.'),
});

export const signupSchema = z.object({
  email: z
    .string()
    .trim()
    .min(3, 'A valid email address is required.')
    .max(128, 'Email is too long.')
    .email('Please provide a valid email address.'),
  password: z
    .string()
    .min(6, 'Password must be between 6 and 128 characters.')
    .max(128, 'Password must be between 6 and 128 characters.'),
  displayName: z.string().trim().max(100, 'Display name is too long.').optional(),
  receivePlatformUpdates: z.boolean().optional().default(true),
  receiveBlogUpdates: z.boolean().optional().default(true),
  siteUrl: z.string().trim().max(512).optional(),
});

export const signinSchema = z.object({
  email: z
    .string()
    .trim()
    .min(3, 'Email and password are required.')
    .max(128, 'Email is too long.')
    .email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.').max(128, 'Password is too long.'),
});

export const updateProfileSchema = z.object({
  uid: z.string().trim().regex(SAFE_UID_REGEX, 'Valid user UID is required.'),
  displayName: z.string().trim().max(100, 'Display name is too long.').optional(),
  receivePlatformUpdates: z.boolean().optional(),
  receiveBlogUpdates: z.boolean().optional(),
});

export const subscriberSchema = z.object({
  email: z
    .string()
    .trim()
    .min(3, 'A valid email address is required.')
    .max(128, 'Email is too long.')
    .email('Please provide a valid email address format.'),
  name: z.string().trim().max(100, 'Name is too long.').optional(),
  uid: z.string().trim().regex(SAFE_UID_REGEX).optional(),
  receivePlatformUpdates: z.boolean().optional().default(true),
  receiveBlogUpdates: z.boolean().optional().default(true),
  siteUrl: z.string().trim().max(512).optional(),
});

export const unsubscribeSchema = z.object({
  email: z
    .string()
    .trim()
    .min(3, 'A valid email address is required.')
    .max(128, 'Email is too long.')
    .email('Please provide a valid email address.'),
});

export const testEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(3, 'Email address is required.')
    .max(128, 'Email is too long.')
    .email('Please provide a valid recipient email address.'),
  name: z.string().trim().max(100, 'Name is too long.').optional(),
  siteUrl: z.string().trim().max(512).optional(),
});

export const broadcastProjectSchema = z.object({
  title: z.string().trim().min(1, 'Project title is required for broadcast.').max(200),
  category: z.string().trim().max(100).optional(),
  description: z.string().trim().max(2000).optional(),
  badge: z.string().trim().max(40).optional(),
  tags: z.array(z.string().trim().max(40)).max(12).optional(),
  customNote: z.string().trim().max(2000).optional(),
  speechNarrative: z.string().trim().max(2000).optional(),
  siteUrl: z.string().trim().max(512).optional(),
});

export const publishUpdateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required for update publication.').max(200),
  description: z.string().trim().min(1, 'Description is required for update publication.').max(2000),
  category: z.string().trim().max(100).optional(),
  badge: z.string().trim().max(40).optional(),
  tags: z.array(z.string().trim().max(40)).max(12).optional(),
  customNote: z.string().trim().max(2000).optional(),
  siteUrl: z.string().trim().max(512).optional(),
});

export const promoTrackSchema = z.object({
  source: z.string().trim().min(1).max(64).optional(),
});

export const promoBroadcastDigestSchema = z.object({
  siteUrl: z.string().trim().max(512).optional(),
});

export const sponsorClickSchema = z.object({
  sponsorId: z.string().trim().max(64).optional(),
  url: z.string().trim().max(256).optional(),
  zone: z.string().trim().max(64).optional(),
  format: z.string().trim().max(32).optional(),
});

export const sponsorImpressionSchema = z.object({
  sponsorId: z.string().trim().max(64),
  zone: z.string().trim().max(64).optional(),
  format: z.string().trim().max(32).optional(),
});

export const assistantSyncSchema = z.object({
  query: z.string().trim().max(1000).optional(),
  category: z.string().trim().max(64).optional(),
});

const chatAttachmentSchema = z.object({
  mimeType: z.string().trim().max(128).optional(),
  data: z.string().max(8_000_000).optional(),
  name: z.string().trim().max(200).optional(),
});

export const chatRequestSchema = z.object({
  prompt: z.string().max(12000).optional(),
  history: z.array(z.unknown()).max(60).optional(),
  languageCode: z.string().trim().max(32).optional().default('en-US'),
  attachments: z.array(chatAttachmentSchema).max(6).optional(),
  profileContext: z.record(z.string(), z.unknown()).optional(),
});

export const ttsSchema = z.object({
  text: z.string().trim().min(1, 'Text is required').max(12000, 'Text is too long.'),
  languageCode: z.string().trim().max(32).optional().default('en-US'),
});

export const faceVerifySchema = z.object({
  faceCapture: z.string().min(1, 'No face image received.').max(9_000_000, 'Image payload too large.'),
  livenessCapture: z.string().max(9_000_000).optional(),
  livenessChallenge: z.string().trim().max(200).optional(),
  verificationMethod: z.string().trim().max(80).optional(),
  biometricMetrics: z.record(z.string(), z.unknown()).optional(),
  uid: z.string().trim().regex(SAFE_UID_REGEX).optional(),
  purpose: z.string().trim().max(64).optional(),
  isCvDownloadFlow: z.boolean().optional(),
  skipEmail: z.boolean().optional(),
  docUniqueId: z.string().trim().max(128).optional(),
  telemetry: z.record(z.string(), z.unknown()).optional(),
});

export const faceTokenSchema = z.object({
  verificationToken: z.string().trim().max(4096).optional(),
  token: z.string().trim().max(4096).optional(),
});

export const cvDownloadNotifySchema = z.object({
  filename: z.string().trim().max(180).optional(),
  faceCapture: z.string().max(9_000_000).optional(),
  docUniqueId: z.string().trim().max(128).optional(),
  verificationToken: z.string().trim().max(4096).optional(),
  telemetry: z.record(z.string(), z.unknown()).optional(),
});

export const transcribeSchema = z.object({
  audioBase64: z.string().min(1, 'audioBase64 is required').max(10_000_000, 'Audio payload is too large.'),
  mimeType: z.string().trim().max(128).optional().default('audio/webm'),
});

export const personaInquiryCreateSchema = z.object({
  referenceId: z.string().trim().regex(/^[A-Za-z0-9._-]{3,128}$/).optional(),
  note: z.string().trim().max(256).optional(),
});

export const personaVerifySchema = z.object({
  inquiryId: z
    .string()
    .trim()
    .regex(/^inq_[A-Za-z0-9_-]{4,128}$/, 'Invalid Persona inquiry identifier.'),
  telemetry: z.record(z.string(), z.unknown()).optional(),
});

export const semanticSearchSchema = z.object({
  query: z.string().max(300).optional(),
});

export const sendpulseMcpCallSchema = z.object({
  name: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_.:-]{1,128}$/, 'Invalid MCP tool name.'),
  arguments: z.record(z.string(), z.unknown()).optional().default({}),
  confirm: z.boolean().optional().default(false),
});
