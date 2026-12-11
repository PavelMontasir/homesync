# CLAUDE.md - HomeSync Developer Guide
- Stack: Next.js (App Router), TypeScript, Tailwind CSS v4, Supabase (PostgreSQL, Auth, RLS).
- Server Actions: app/{auth,tasks,expenses,bills,family,settings,onboarding}/actions.ts (all mutating routes require auth + RLS).
- Money: Stored in integer cents (amount_cents).
- Verify: npx tsc --noEmit && npm run lint && npm run build
