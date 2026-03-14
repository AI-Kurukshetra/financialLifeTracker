# Financial Life Tracker

Modern personal finance SaaS built with Next.js App Router, Supabase, Tailwind CSS, and Recharts.

## Features

- Authentication with Supabase (`/login`, `/signup`, protected app routes)
- Unified dashboard with net worth formula
- Modules:
  - Investments
  - Stock Portfolio
  - Loans
  - Borrow / Lend
  - Insurance
  - Future Wealth Calculator
  - Smart Reminders
  - AI Screenshot Import (mocked workflow)
  - Profile
- Reusable SaaS components (top nav, summary cards, data tables, charts, widgets)
- Supabase schema + RLS policies + demo seed SQL
- Vercel-ready structure

## Tech

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- Recharts

## Environment Variables

Copy `.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (required for server/admin scripts if you add them)

## Database Setup

Run SQL in Supabase SQL Editor:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/seed.sql` (replace placeholder user UUID before running)

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build Check

```bash
npm run lint
npm run build
```
