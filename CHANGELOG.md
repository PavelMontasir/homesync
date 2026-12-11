# Changelog

## [1.0.2] - 2026-12-11
- Upgraded Docker base image and engines to Node.js 22 LTS; fixed multi-stage runner config.
- Removed unused CLI devDependencies and verified `npm audit --omit=dev` reports 0 vulnerabilities.
- Aligned Docker Compose `.env` handling and documented canonical Supabase migration order.

## [1.0.1] - 2026-12-11
- Added route-level authentication guard in `lib/supabase/middleware.ts` (invoked via `proxy.ts`) and same-origin redirect validation in `app/auth/callback/route.ts`.

## [1.0.0] - 2026-12-11
- Initial release: multi-tenant households with Supabase Auth & RLS, shared tasks, cent-accurate expense splitting, bills tracker, family invites, Glass UI, and PWA manifest.
