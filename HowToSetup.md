# How to Set Up HomeSync

## 1. Prerequisites
- Node.js 22+ (`>=22`, matching `.nvmrc`) and npm 10+ (VPS) OR Docker & Docker Compose
- A Supabase project (free tier works)

## 2. Database Setup (Canonical Order)
1. Open Supabase SQL Editor and run `supabase/migrations/001_initial_schema.sql`, `002_grant_permissions.sql`, and `003_accept_invitation_rpc.sql` in order (`database/schema.sql` is the combined equivalent; apply one or the other, not both).
2. Optionally run `database/seed.sql` in development only after creating your first user.
3. In Authentication -> URL Configuration, set Site URL to your domain (or `http://localhost:3000`) and allow `http://localhost:3000/auth/callback` and `https://your-domain.com/auth/callback`.
4. Run `cp .env.example .env` (and `cp .env.example .env.local` for local dev) and add your public Supabase URL and Anon Key. NEVER place the Supabase `service_role` key in `NEXT_PUBLIC_*` variables or Docker build args.

## 3. Target A: Node.js VPS
Run: `npm ci && npm run build && npm run start`

## 4. Target B: Docker
Ensure `.env` exists (copied from `.env.example`), then run: `docker compose up -d --build`.
Note: Because `NEXT_PUBLIC_*` values are baked at build time, re-run `docker compose up -d --build` after any `.env` change.
Open `http://localhost:3000`.

## 5. First Admin Login
Sign up at `/signup` and complete `/onboarding` (the creator receives the `admin` role automatically).
