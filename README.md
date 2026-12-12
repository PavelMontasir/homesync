# HomeSync

Multi-tenant household management SaaS for families and roommates built with Next.js (App Router), TypeScript, Tailwind CSS v4, and Supabase (PostgreSQL, Auth, Row Level Security).

## Key Features
- Multi-tenant households with Supabase Auth, PostgreSQL RLS, onboarding, and token-based invites (/invite/[token]).
- Shared task tracking, integer-cent expense splitting, bills tracker with due dates, spending analytics, Glass UI (Light/Dark), and installable PWA.

## Prerequisites
- Node.js 22+ (>=22, matching .nvmrc, package.json engines, and Dockerfile node:22-alpine) and npm 10+, OR Docker & Docker Compose.
- A Supabase project (PostgreSQL + Auth).

## Clean-Machine Setup (Summary — full guide in HowToSetup.md)
1. Database (Canonical Order): In Supabase SQL Editor, run supabase/migrations/001_initial_schema.sql, 002_grant_permissions.sql, and 003_accept_invitation_rpc.sql in order. Note: database/schema.sql is the exact combined single-file equivalent (apply either migrations 001-003 OR database/schema.sql, not both). Optionally run database/seed.sql in development only (contains no real users or passwords).
2. Supabase Auth URLs: Set Site URL to your domain (or http://localhost:3000) and allow http://localhost:3000/auth/callback and https://your-domain.com/auth/callback.
3. Environment Variables: Run `cp .env.example .env` (and `cp .env.example .env.local` for local dev). Fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. NEVER place the Supabase service_role key in NEXT_PUBLIC_* variables or Docker build args.
4. Node.js / VPS Run: `npm ci && npm run build && npm run start`.
5. Docker Run: With .env created, run `docker compose up -d --build` (passes NEXT_PUBLIC_* build args and fails fast if required vars are missing).
6. First Admin Account: Register at /signup and complete /onboarding (creator is assigned the admin role automatically).

## Security & Verification
- Auth & Access Control: Root proxy.ts invokes lib/supabase/middleware.ts (updateSession) to guard protected routes; every mutating Server Action in app/*/actions.ts independently verifies supabase.auth.getUser() and household membership/role, backed by PostgreSQL RLS on all tables.
- Dependency Audit (2026-12-12): All package.json versions are exact-pinned with package-lock.json committed. Verified on Node 22 via `npm ci && npm audit --omit=dev` -> `found 0 vulnerabilities`. `npm run typecheck` and `npm run build` pass with 0 errors.

## License
Commercial license terms per Vibe96 purchase. See LICENSE-NOTE.md.
