# CLAUDE.md - HomeSync Developer Guide
- Stack: Next.js 16 (App Router, next.config.mjs), TypeScript, Tailwind CSS v4, Supabase (PostgreSQL, Auth, RLS).
- Auth Entry Point: Root proxy.ts delegates session refresh and unauthenticated route protection to lib/supabase/middleware.ts (updateSession).
- Server Actions: app/{auth,tasks,expenses,bills,family,settings,onboarding}/actions.ts verify supabase.auth.getUser() and household_members access, backed by PostgreSQL RLS.
- Database: supabase/migrations/001..003 are canonical; database/schema.sql is their combined equivalent; database/seed.sql is dev-only with no credentials.
- Money Convention: All monetary amounts are stored and computed in integer cents (amount_cents).
- Verify: npm run typecheck && npm run lint && npm run build && npm audit --omit=dev
