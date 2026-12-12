# Changelog

## [1.0.6]
- Replaced `@tailwindcss/turbopack` with official `@tailwindcss/postcss@4.3.5` + `postcss.config.mjs` and aligned `tailwindcss@4.3.5`.
- Updated `Dockerfile` builder to run `npm run build && npm prune --omit=dev` and copy pruned `node_modules` cleanly into the runner stage.
- Hardened `getSafeNextPath` in `lib/supabase/middleware.ts` to preserve relative query strings and reject backslashes; documented `proxy.ts` matcher and `npm audit --omit=dev` (`found 0 vulnerabilities`).

## [1.0.5]
- Switched to pure JS `next.config.mjs`, added fail-fast Docker build-arg checks, and narrowed public auth paths.

## [1.0.0]
- Initial release: multi-tenant households with Supabase Auth & RLS, shared tasks, cent-accurate expense splitting, bills tracker, family invites, Glass UI, and PWA manifest.
