# HomeSync

**HomeSync** is a full-stack, multi-tenant household management SaaS built with **Next.js (App Router), TypeScript, Tailwind CSS, and Supabase (PostgreSQL, Auth, Row Level Security)**.

Designed with a warm editorial **Glass UI**, responsive Light/Dark mode, and custom minimalist line-art illustrations, HomeSync helps families and roommates coordinate shared tasks, split expenses with cent-level accuracy, track recurring bills, and manage household members from one workspace.

## Who It Is For
- Families and roommates managing shared chores, groceries, utilities, and monthly budgets.
- Indie founders and agencies looking for a clean, production-ready multi-tenant Next.js + Supabase SaaS starter.

## Key Features
- **Multi-Tenant Households & RLS:** Complete workspace isolation using Supabase Auth and PostgreSQL Row Level Security, including onboarding and invite-token flows (`/invite/[token]`).
- **Shared Task Management:** Create, filter, and complete household tasks with real-time progress tracking.
- **Cent-Accurate Expense Splitting:** Integer-cent accounting with category breakdowns and weekly spending analytics.
- **Bills & Utilities Tracker:** Track upcoming unpaid bills, due dates, and totals with live sidebar badge counts.
- **Editorial Glass UI & Theme Toggle:** Frosted translucent surfaces, hover-reactive color washes, and instant Light/Dark mode switching.
- **Installable PWA:** Responsive mobile drawer navigation and web app manifest (`app/manifest.ts`).

## Tech Stack
- **Framework:** Next.js (App Router), React, TypeScript
- **Styling:** Tailwind CSS v4, Lucide Icons, custom Glass UI design tokens
- **Database & Auth:** Supabase (PostgreSQL + Auth + RLS)
- **Deployment:** Vercel / Docker / Node.js VPS

## Quick Start
See [`HowToSetup.md`](./HowToSetup.md) for complete step-by-step installation instructions (VPS, Docker, Supabase database setup, first admin login, and branding customization).

## License
See [`LICENSE-NOTE.md`](./LICENSE-NOTE.md).
