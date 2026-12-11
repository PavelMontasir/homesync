# How to Set Up HomeSync

## 1. Prerequisites
- Node.js 20+ and npm 10+ (VPS) OR Docker & Docker Compose
- A Supabase project (free tier works)

## 2. Database Setup (PostgreSQL / Supabase)
1. Open Supabase SQL Editor and run database/schema.sql.
2. In Authentication -> URL Configuration, set Site URL to your domain (or http://localhost:3000) and add http://localhost:3000/** and https://your-domain.com/** to Redirect URLs.
3. Copy .env.example to .env.local and add your Supabase URL and Anon Key.

## 3. Target A: Node.js VPS
Run: npm ci && npm run build && npm run start
For production, use: pm2 start npm --name homesync -- start

## 4. Target B: Docker
Run: docker compose up -d --build
Open http://localhost:3000

## 5. First Admin Login & Demo Data
1. Sign up at /signup and complete /onboarding (creator gets admin role).
2. Optionally run database/seed.sql in Supabase SQL Editor for sample data.

## 6. Branding
- Name/metadata: app/layout.tsx, app/manifest.ts, components/layout/app-sidebar.tsx
- Colors/Glass UI: app/globals.css
- Illustration: components/dashboard/editorial-illustrations.tsx
