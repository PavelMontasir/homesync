# CLAUDE.md - HomeSync Developer Guide
- Stack: Next.js 16 (App Router, `next.config.mjs`), TypeScript, Tailwind CSS v4 (`@tailwindcss/postcss` + `postcss.config.mjs`), Supabase (PostgreSQL, Auth, RLS).
- Auth Entry Point: Root `proxy.ts` (matcher `/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)`) calls `lib/supabase/middleware.ts` (`updateSession`).
- Server Actions: `app/{auth,tasks,expenses,bills,family,settings,onboarding}/actions.ts` independently verify `supabase.auth.getUser()` and `household_members` access/role, backed by PostgreSQL RLS.
- Database: `supabase/migrations/001..003` are canonical; `database/schema.sql` is their combined equivalent; `database/seed.sql` is dev-only with no credentials.
- Money Convention: All monetary amounts are stored and computed in integer cents (`amount_cents`).
- Verify: `npm run typecheck && npm run lint && npm run build && npm run audit`
