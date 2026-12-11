import crypto from 'crypto';
import nodemailer, { type SendMailOptions, type Transporter } from 'nodemailer';
import { serverConfig } from './config.ts';

export type SmtpAuthState = 'unconfigured' | 'ready' | 'verified' | 'auth_rejected';

let cachedTransporter: Transporter | null = null;
let smtpAuthState: SmtpAuthState = serverConfig.gmailAppPassword ? 'ready' : 'unconfigured';
let authRejectedLoggedOnce = false;
let lastAuthErrorReason: string | null = null;

export function getSmtpCredentialFingerprint(): string {
  if (!serverConfig.gmailAppPassword) return 'unconfigured';
  return crypto
    .createHash('sha256')
    .update(`${serverConfig.gmailUser}:${serverConfig.gmailAppPassword}`)
    .digest('hex')
    .slice(0, 12);
}

export function isSmtpAuthError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { code?: unknown; responseCode?: unknown; message?: unknown; response?: unknown };
  const code = typeof record.code === 'string' ? record.code.toUpperCase() : '';
  const responseCode = typeof record.responseCode === 'number' ? record.responseCode : 0;
  const combinedText = `${typeof record.message === 'string' ? record.message : ''} ${
    typeof record.response === 'string' ? record.response : ''
  }`;
  return (
    code === 'EAUTH' ||
    responseCode === 535 ||
    /535-5\.7\.8|Invalid login|Username and Password not accepted|Application-specific password required/i.test(
      combinedText
    )
  );
}

export function markSmtpAuthRejected(reason?: string): void {
  smtpAuthState = 'auth_rejected';
  cachedTransporter = null;
  lastAuthErrorReason =
    reason ||
    'Gmail SMTP authentication was rejected (535-5.7.8 Username and Password not accepted). Update GMAIL_APP_PASSWORD with a valid 16-character Google App Password.';
  if (!authRejectedLoggedOnce) {
    authRejectedLoggedOnce = true;
    console.info(
      `[Gmail SMTP] Credentials rejected for ${serverConfig.gmailUser} (535 Invalid login). Background SMTP dispatch paused; local logging and direct Gmail web/mailto links remain active.`
    );
  }
}

export function getSmtpTransporter(options?: { allowRetryAfterAuthError?: boolean }): Transporter | null {
  const gmailUser = serverConfig.gmailUser || 'mr216873@gmail.com';
  const gmailPass = serverConfig.gmailAppPassword;

  if (!gmailPass) {
    smtpAuthState = 'unconfigured';
    return null;
  }

  if (smtpAuthState === 'auth_rejected' && !options?.allowRetryAfterAuthError) {
    return null;
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  return cachedTransporter;
}

export interface SafeSendMailResult {
  ok: boolean;
  messageId?: string;
  authRejected?: boolean;
  unconfigured?: boolean;
  error?: string;
}

export async function sendSmtpMailSafely(
  mailOptions: SendMailOptions,
  contextTag: string,
  options?: { allowRetryAfterAuthError?: boolean; customTransporter?: Transporter | null }
): Promise<SafeSendMailResult> {
  const transporter =
    options?.customTransporter !== undefined
      ? options.customTransporter
      : getSmtpTransporter({ allowRetryAfterAuthError: options?.allowRetryAfterAuthError });

  if (!transporter) {
    return {
      ok: false,
      authRejected: smtpAuthState === 'auth_rejected',
      unconfigured: smtpAuthState === 'unconfigured',
      error:
        smtpAuthState === 'auth_rejected'
          ? lastAuthErrorReason || 'Gmail SMTP credentials rejected (535 Invalid login).'
          : 'Gmail SMTP not configured (GMAIL_APP_PASSWORD missing).',
    };
  }

  try {
    const info = await transporter.sendMail(mailOptions);
    smtpAuthState = 'verified';
    authRejectedLoggedOnce = false;
    lastAuthErrorReason = null;
    return {
      ok: true,
      messageId: info?.messageId,
    };
  } catch (err: unknown) {
    if (isSmtpAuthError(err)) {
      markSmtpAuthRejected();
      return {
        ok: false,
        authRejected: true,
        error: 'Gmail SMTP credentials rejected (535 Invalid login).',
      };
    }

    const message = err instanceof Error ? err.message : String(err);
    console.info(`[${contextTag}] SMTP dispatch notice (fallback active): ${message}`);
    return {
      ok: false,
      authRejected: false,
      error: message,
    };
  }
}

export function getSmtpHealthStatus() {
  return {
    smtpConfigured: Boolean(serverConfig.gmailAppPassword),
    smtpAuthValid: smtpAuthState === 'ready' || smtpAuthState === 'verified',
    smtpStatus: smtpAuthState,
    credentialFingerprint: getSmtpCredentialFingerprint(),
  };
}
