# HomeSync

Multi-tenant household management SaaS built with Next.js 16 (App Router), Supabase (Auth, PostgreSQL, RLS), Tailwind CSS, and TypeScript.

## Features
- Authentication & Onboarding: Email/password auth with automatic profile creation and multi-currency household setup.
- Tasks CRUD: Create, prioritize, check off (with useOptimistic), and delete shared chores.
- Shared Expenses: Exact integer-cent equal splitting across household members and live net balance tracking.
- Bills Management: Track recurring utilities, due dates, payment status, and automatic overdue detection.
- Family & Invitations: Role-based access (owner, admin, member) and secure token-based invite links (/invite/[token]).
- Live Analytics & Settings: 7-day spending chart, real-time alert feed, profile/household settings, and light/dark mode.

## Local Setup
1. Install dependencies: npm install
2. Create .env.local with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
3. Run the SQL migrations in Supabase SQL Editor in order:
   - supabase/migrations/001_initial_schema.sql
   - supabase/migrations/002_grant_permissions.sql
   - supabase/migrations/003_accept_invitation_rpc.sql
4. Start the dev server: npm run dev
