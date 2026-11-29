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
- `ADMIN_SECRET` / `ADMIN_KEY` — Token(s) protecting admin report and annual governance endpoints
- `SESSION_SECRET` / `BIOMETRIC_TOKEN_SECRET` — HMAC signing secrets (ephemeral runtime keys are generated automatically if omitted)
- `PORT` / `NODE_ENV` — Runtime port (defaults to `3000`) and environment (`development` or `production`)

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
