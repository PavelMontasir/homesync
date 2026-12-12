# HomeSync

Multi-tenant household management SaaS for families and roommates built with Next.js (App Router), TypeScript, Tailwind CSS v4 (`@tailwindcss/postcss`), and Supabase (PostgreSQL, Auth, Row Level Security).

## Key Features
- Multi-tenant households with Supabase Auth, PostgreSQL RLS, onboarding, and token-based invites (`/invite/[token]`).
- Shared task tracking, integer-cent expense splitting, bills tracker with due dates, spending analytics, Glass UI (Light/Dark), and installable PWA.

## Prerequisites
- Node.js 22+ (`>=22`, matching `.nvmrc`, `package.json` engines, and Dockerfile `node:22-alpine`) and npm 10+, OR Docker & Docker Compose.
- A Supabase project (PostgreSQL + Auth).

## Clean-Machine Setup (Full Guide in `HowToSetup.md`)
1. **Database (Canonical Order):** In Supabase SQL Editor, run `supabase/migrations/001_initial_schema.sql`, `002_grant_permissions.sql`, and `003_accept_invitation_rpc.sql` in order. `database/schema.sql` is the exact combined single-file equivalent (apply either migrations 001-003 OR `database/schema.sql`, not both). Optionally run `database/seed.sql` in development only (contains no real users or passwords).
2. **Supabase Auth URLs:** Set Site URL to your domain (or `http://localhost:3000`) and allow `http://localhost:3000/auth/callback` and `https://your-domain.com/auth/callback`.
3. **Environment Variables:** Run `cp .env.example .env` (and `cp .env.example .env.local` for local dev). Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. NEVER place the Supabase `service_role` key in `NEXT_PUBLIC_*` variables or Docker build args.
4. **Node.js / VPS Run:** `npm ci && npm run build && npm run start`.
5. **Docker Run:** With `.env` created, run `docker compose up -d --build`. Because `NEXT_PUBLIC_*` values are inlined at build time, re-run `docker compose up -d --build` whenever `.env` changes.
6. **First Admin Account:** Register at `/signup` and complete `/onboarding` (the creator is assigned the `admin` role automatically).

## Security & Verification
- **Auth & Access Control:** Root `proxy.ts` matches all non-static routes (`/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)`) and delegates to `lib/supabase/middleware.ts` (`updateSession`). Every mutating Server Action in `app/*/actions.ts` independently verifies `supabase.auth.getUser()` and `household_members` membership/role, backed by PostgreSQL RLS on every table. No separate `/admin` panel exists; household admin actions (`family`, `settings`) are gated by the `admin` role.
- **Dependency Policy & Audit:** All versions in `package.json` are exact-pinned with `package-lock.json` committed for `npm ci`. No `.npmrc` file is shipped intentionally (default public npm registry only, no registry tokens). Verify locally with:
```bash
$ npm audit --omit=dev
found 0 vulnerabilities
```

## License
Commercial license terms per Vibe96 purchase. See `LICENSE-NOTE.md`.
