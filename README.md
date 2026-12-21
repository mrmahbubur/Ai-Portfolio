# M R S Portfolio & Interactive Concierge

Full-stack TypeScript web application built with React, Vite, Tailwind CSS, Express, Firebase Auth/Firestore, and server-side Gemini API proxies, configured for Google AI Studio, GitHub, and Render deployment.

## Architecture & Directory Layout

```text
.
├── public/                 Static public assets, PWA icons, and verified media
├── src/
│   ├── assets/             Application artwork & portraits
│   ├── components/         Modular React UI components
│   ├── db/                 Optional PostgreSQL schema & queries
│   ├── lib/                Firebase client & Firebase Admin initialization
│   ├── middleware/         Firebase ID token authentication middleware
│   ├── prompts/            Server-side assistant instructions
│   ├── server/
│   │   ├── config.ts       Centralized environment variable configuration
│   │   ├── securityShield.ts Helmet CSP, HTTPS redirect, CORS allowlist, rate limits, admin guard
│   │   ├── validationSchemas.ts Zod schemas for API payload validation
│   │   ├── accounts.ts     Server account hashing (scrypt) and signed HMAC sessions
│   │   └── ...             Email, PDF CV generation, Gravatar sync, annual policy governance
│   └── utils/              Shared formatting, sanitization, and CV utilities
├── data/
│   ├── site_policies.json  Public legal & compliance manifest
│   └── annual_updates_history.json Public annual compliance audit log
├── server.ts               Express entrypoint (API proxies, SSR SEO meta, Vite dev / prod static)
├── firestore.rules         Strict owner-scoped Firestore security rules
├── render.yaml             Render Node 22 Web Service deployment blueprint
├── .env.example            Documented environment variable names (no values)
└── package.json
```

## Security Posture

- **Secrets Server-Side Only**: Gemini, Gmail SMTP, Gravatar, session signing, and admin credentials are read strictly on the server via `src/server/config.ts`.
- **HTTP Hardening (`helmet`)**: Enforces `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Permissions-Policy`, and production `Strict-Transport-Security` + HTTP-to-HTTPS `301` redirect.
- **Origin & Rate Protection**: `/api/*` CORS restricts cross-origin browser requests to configured host origins, paired with sliding-window IP rate limiters (`auth`, `submissions`, `verification`, and general API).
- **Schema Validation & Auth**: Auth, inquiry, and subscription payloads are validated with `zod`; profile modifications require a valid `HttpOnly` / Bearer session token or Firebase ID token matching the target UID; internal error stacks are logged server-side only.
- **Crawl Hygiene**: `/robots.txt` explicitly disallows `/api/`, `/health`, and `/ready`.

## Environment Variables

Configure these keys in your local `.env` file (never commit `.env`), AI Studio Secrets panel, or Render **Environment** tab:

- `GEMINI_API_KEY` — Required for AI assistant, TTS, transcription, face verification, and search APIs
- `APP_URL` — Canonical deployment URL (auto-populated in AI Studio)
- `RENDER_EXTERNAL_URL` — Canonical Render URL (auto-populated by Render)
- `SHARED_APP_URL` — Optional companion app origin for CORS allowlisting
- `GRAVATAR_API_KEY` — Optional Gravatar REST API token
- `GMAIL_USER` — Optional sender Gmail address for SMTP notifications
- `GMAIL_APP_PASSWORD` — Optional Google App Password for SMTP dispatch
- `GMAIL_RECIPIENT` — Destination inbox for inquiry notifications
- `SENDPULSE_API_KEY` — Required for SendPulse transactional emails (`Authorization: Bearer <SENDPULSE_API_KEY>`)
- `SENDPULSE_API_FROM_EMAIL` — Verified SendPulse sender email (defaults to `devtest@sendpulseemail.com` for SMTP Test plan accounts)
- `SENDPULSE_API_FROM_NAME` — Optional sender display name for SendPulse
- `SENDPULSE_API_BASE_URL` — Optional SendPulse REST base URL (defaults to `https://api.sendpulse.com`)
- `SENDPULSE_CLIENT_ID` — Required for headless SendPulse MCP server access (`X-Client-ID`)
- `SENDPULSE_CLIENT_SECRET` — Required for headless SendPulse MCP server access (`X-Client-Secret`)
- `SENDPULSE_MCP_URL` — Optional SendPulse MCP Streamable HTTP endpoint (defaults to `https://mcp.sendpulse.com/mcp`)
- `ADMIN_SECRET` / `ADMIN_KEY` — Token(s) protecting admin report and annual governance endpoints
- `SESSION_SECRET` / `BIOMETRIC_TOKEN_SECRET` — HMAC signing secrets (ephemeral runtime keys are generated automatically if omitted)
- `PORT` / `NODE_ENV` — Runtime port (defaults to `3000`) and environment (`development` or `production`)

## SendPulse API Integration (Bearer Key, No OAuth)

The SendPulse client lives in `src/server/sendpulse.ts` and communicates directly with the SendPulse REST API (`https://api.sendpulse.com`) using `Authorization: Bearer <SENDPULSE_API_KEY>`.

### Setup Steps

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Add your SendPulse API key to `.env` (never hardcode keys in source files):
   ```dotenv
   SENDPULSE_API_KEY=your_sendpulse_api_key
   SENDPULSE_API_FROM_EMAIL=devtest@sendpulseemail.com
   SENDPULSE_API_FROM_NAME=M R S Portfolio
   SENDPULSE_API_BASE_URL=https://api.sendpulse.com
   ```
3. Test authentication and send a test email from the CLI:
   ```bash
   # Verify Bearer token via GET /user/info only
   npm run sendpulse:test -- --verify-only

   # Verify token + send a test email via POST /smtp/emails (optional --reply-to)
   npm run sendpulse:test -- --to recipient@example.com --reply-to reply@example.com
   ```

### SMTP Test (Demo) Plan vs. Verified Domain Plans

- **Pre-Verified Test Sender (`devtest@sendpulseemail.com`)**: New SendPulse accounts start on the **SMTP Test** plan with `devtest@sendpulseemail.com` pre-verified and Active out of the box. `SENDPULSE_API_FROM_EMAIL` defaults to `devtest@sendpulseemail.com` so you can send a test email immediately.
- **Expected Demo Overrides**: While on the SMTP Test plan, SendPulse automatically overrides the sender to `SP test <devtest@sendpulseemail.com>` and prepends `For development purposes only: ` to your email subject regardless of the `from` or `subject` passed in the request. This is expected SendPulse demo behavior.
- **Upgrading / Verifying Your Own Domain (`HTTP 422`)**: `devtest@sendpulseemail.com` is only available on the Test plan and is removed once you verify your own domain and sender. On Free or paid plans, update `SENDPULSE_API_FROM_EMAIL` to your own verified sender email—sending with an unverified address returns `HTTP 422` (`Sender is not valid`).
- **Rate Limits & Quotas (`HTTP 429`)**: SMTP Test accounts enforce strict total and hourly sending quotas. Non-2xx and `HTTP 429` quota responses are caught and surfaced through `SendPulseApiError` (including `retryAfterSeconds` when returned by SendPulse).
- **Base64 HTML Encoding & `reply_to`**: SendPulse's `POST /smtp/emails` endpoint expects Base64-encoded HTML (`<p>Hi</p>` -> `PHA+SGk8L3A+`). `sendEmail()` automatically Base64-encodes UTF-8 HTML (without double-encoding pre-encoded Base64 HTML) and maps optional `replyTo` to `email.reply_to`.

### Usage Examples

```ts
import { verifyAuth, sendEmail, SendPulseApiError } from './src/server/sendpulse.ts';

async function run() {
  try {
    // 1. Verify API Key -> GET /user/info
    const auth = await verifyAuth();
    console.log('Authenticated SendPulse user:', auth.user);

    // 2. Send Email -> POST /smtp/emails (html is automatically Base64-encoded)
    const result = await sendEmail({
      from: { email: 'sender@example.com', name: 'Name' },
      to: [{ email: 'recipient1@example.com', name: 'Recipient1 name' }],
      replyTo: { email: 'reply@example.com', name: 'Reply name' },
      subject: 'Subject',
      html: '<p>Hi</p>',
      text: 'Hi',
    });
    console.log('Sent successfully:', result);
  } catch (err) {
    if (err instanceof SendPulseApiError) {
      console.error(`SendPulse [${err.code}] HTTP ${err.status}: ${err.message}`);
    }
  }
}
```

## SendPulse MCP Server (Headless Backend Client)

This application also includes a server-side Streamable HTTP MCP client (`src/server/sendpulseMcp.ts`) targeting `https://mcp.sendpulse.com/mcp` using SendPulse's headless `X-Client-ID` and `X-Client-Secret` headers (no browser OAuth required on the server).

### Setup & Verification

1. Generate client credentials at `https://login.sendpulse.com/settings/#api` (**Client credentials** → **Generate new API keys**).
2. Add them to your local `.env` or hosting secret manager (never commit credentials):
   ```dotenv
   SENDPULSE_CLIENT_ID=your_client_id
   SENDPULSE_CLIENT_SECRET=your_client_secret
   SENDPULSE_MCP_URL=https://mcp.sendpulse.com/mcp
   ```
3. Run the CLI verifier:
   ```bash
   # Handshake, tool listing, and read-only account summary (user_info_show + product checks)
   npm run sendpulse:mcp-verify

   # List all tools exposed by the server
   npm run sendpulse:mcp-verify -- --tools

   # Run a specific tool
   npm run sendpulse:mcp-verify -- --call user_info_show --args '{}'
   ```

### Admin Endpoints (Protected by `requireAdminAuthorization`)

- `GET /api/mcp/sendpulse/status` — Reports whether MCP headless credentials are configured and the endpoint URL
- `GET /api/mcp/sendpulse/verify` — Performs handshake, lists tools, and runs read-only account discovery (`user_info_show`, mailing lists, bots, automations, pipelines, SMTP totals, SMS/Viber campaigns, web push, pop-ups, courses)
- `GET /api/mcp/sendpulse/tools` — Lists tools exposed by the MCP server
- `POST /api/mcp/sendpulse/call` — Calls `{ "name": "...", "arguments": {}, "confirm": false }`; destructive (`*_delete`), direct-email, consent/quota, and `execute_prepared_action` / `call_tool` calls return HTTP `409` unless `"confirm": true` is explicitly passed after previewing with the user

### Connecting Your Own AI Client

If you want to connect SendPulse MCP to your personal AI assistant instead of the app backend, use `https://mcp.sendpulse.com/mcp` or follow SendPulse's client guide at `https://sendpulse.com/knowledge-base/account-settings/mcp-server` (Claude connector directory, ChatGPT plugin directory, Claude Code, Cursor, VS Code, or Windsurf).

## Local Development

```bash
npm install
cp .env.example .env
# Populate .env locally with your private keys
npm run dev
```

## Production Build & Render Deployment

```bash
npm install --include=dev
npm run build
npm run start
```

Deploy via `render.yaml` from a private GitHub repository (`main` branch auto-deploy recommended). Health checks probe `/api/health`.
