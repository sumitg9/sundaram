# Installation & Deployment Guide — Sundaram

## 1. Prerequisites

- Node.js 20+ and npm 10+
- A Supabase project (PostgreSQL 15+ with Auth and Storage)
- A Vercel account for production hosting

## 2. Local Installation

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Note on Fallback Mode:** If `.env.local` is not configured yet, the public storefront renders using the verified starter catalog and clearly labeled contact placeholders (`[Update in Admin Settings]`). Database-backed admin features and persistent enquiry storage require Supabase configuration.

## 3. Database & Storage Setup (Supabase)

Run the two version-controlled SQL migrations in order via the **Supabase SQL Editor** or Supabase CLI (`supabase db push`):

1. [`supabase/migrations/0001_initial_schema.sql`](../supabase/migrations/0001_initial_schema.sql)
   - Creates all 19 normalized tables + `product_internal_details`
   - Enables Row Level Security (RLS) on every table
   - Creates `private.has_any_role(...)` authorization helper
   - Configures auth profile auto-creation trigger (`on_auth_user_created`)
2. [`supabase/migrations/0002_storage_and_seed.sql`](../supabase/migrations/0002_storage_and_seed.sql)
   - Creates public Storage buckets (`product-images`, `category-images`, `brand-assets`) with 5 MB image limits and staff-only write policies
   - Seeds the 4 fragrance categories, 14 subcategories, 12 products, manufacturing capabilities, homepage CMS sections, and placeholder site settings

## 4. Run Locally

```bash
npm run dev
```

Visit `http://localhost:3000`.

## 5. Production Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run start
```

## 6. Deploying to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel** (`Framework Preset: Next.js`).
3. Add the environment variables from `.env.example` under **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY` (mark as encrypted / server-only)
   - `NEXT_PUBLIC_SITE_URL` (your production HTTPS domain, e.g. `https://www.sundaram.example`)
   - Optional: `ENQUIRY_NOTIFICATION_WEBHOOK_URL` for instant Slack/Zapier/Resend lead alerts.
4. Deploy. Vercel builds SSR routes, sitemap (`/sitemap.xml`), robots (`/robots.txt`), and the PDF catalogue endpoint (`/api/catalogue/pdf`).
5. In Supabase **Authentication → URL Configuration**, add your production domain to **Site URL** and **Redirect URLs** (`https://yourdomain.com/auth/confirm`).
