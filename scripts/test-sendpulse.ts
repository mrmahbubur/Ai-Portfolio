import 'dotenv/config';
import {
  getSendPulseConfig,
  sendEmail,
  SendPulseApiError,
  verifyAuth,
} from '../src/server/sendpulse.ts';

function readArgValue(args: string[], flag: string): string | undefined {
  const eqPrefix = `${flag}=`;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith(eqPrefix)) {
      return arg.slice(eqPrefix.length).trim();
    }
    if (arg === flag && args[i + 1] && !args[i + 1].startsWith('--')) {
      return args[i + 1].trim();
    }
  }
  return undefined;
}

async function main() {
  const args = process.argv.slice(2);
  const verifyOnly = args.includes('--verify-only');
  const positionalTo = args.find((a) => !a.startsWith('--') && a.includes('@'));
  const toEmail =
    readArgValue(args, '--to') ||
    positionalTo ||
    process.env.SENDPULSE_TEST_TO?.trim() ||
    process.env.GMAIL_RECIPIENT?.trim() ||
    '';

  const subject = readArgValue(args, '--subject') || 'Test';
  const text = readArgValue(args, '--text') || 'Hello from SendPulse API CLI test.';
  const html =
    readArgValue(args, '--html') ||
    '<p>Hello from <strong>SendPulse API</strong> CLI test.</p>';
  const replyToEmail = readArgValue(args, '--reply-to');
  const replyToName = readArgValue(args, '--reply-to-name');

  const config = getSendPulseConfig();
  console.log(`[SendPulse] Base URL: ${config.baseUrl}`);
  console.log(
    `[SendPulse] Configured Sender: ${config.fromName ? `${config.fromName} <${config.fromEmail}>` : config.fromEmail}`
  );

  console.log('[SendPulse] 1/2 Verifying Bearer authentication via GET /user/info...');
  const authResult = await verifyAuth();
  console.log(`[SendPulse] Auth OK (HTTP ${authResult.status}). Account info:`, authResult.user);

  if (verifyOnly) {
    console.log('[SendPulse] --verify-only passed; skipping test email dispatch.');
    return;
  }

  if (!toEmail) {
    throw new Error(
      'Missing recipient email. Pass --to you@example.com or set SENDPULSE_TEST_TO in your environment.'
    );
  }

  console.log(`[SendPulse] 2/2 Sending test email via POST /smtp/emails to ${toEmail}...`);
  const sendResult = await sendEmail({
    to: [{ email: toEmail }],
    subject,
    html,
    text,
    ...(replyToEmail
      ? { replyTo: replyToName ? { email: replyToEmail, name: replyToName } : { email: replyToEmail } }
      : {}),
  });

  console.log(`[SendPulse] Email queued/sent (HTTP ${sendResult.status}). Response:`, sendResult.result);
}

main().catch((err: unknown) => {
  if (err instanceof SendPulseApiError) {
    console.error(`[SendPulse Error] [${err.code}] (HTTP ${err.status}): ${err.message}`);
    if (err.retryAfterSeconds) {
      console.error(`[SendPulse Error] Suggested retry after: ${err.retryAfterSeconds}s`);
    }
    process.exit(1);
  }

  const message = err instanceof Error ? err.message : String(err);
  console.error(`[SendPulse Error] ${message}`);
  process.exit(1);
});
