# Sundaram — *"The beauty of devotion"*

Official brand showcase, manufacturing overview, dynamic product catalogue, and wholesale/distributor portal for **Sundaram**, an incense stick (agarbatti) manufacturing and distribution brand.

## Tech Stack

- **Frontend:** Next.js (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React
- **Forms & Validation:** React Hook Form, Zod, Sonner
- **Backend & Database:** Supabase PostgreSQL, Supabase Auth (`@supabase/ssr`), Row Level Security (RLS), Supabase Storage
- **PDF Catalogue:** Dynamic A4 PDF generation via `pdf-lib` (`/api/catalogue/pdf`)
- **Deployment Target:** Vercel + Supabase Hosted Backend

## Key Routes

### Public Website
- `/` — Brand Homepage (Parallax hero, 4 fragrance categories, featured/bestseller/new arrival products, manufacturing intro, why choose us, wholesale partnership CTA, testimonials, newsletter)
- `/products` — Dynamic searchable, filterable, sortable, paginated product catalogue with Quick View & Enquire Now modals
- `/categories/[slug]` — Category showcase pages (`meditative-sacred`, `floral-essence`, `calming-wellness`, `exotic-woody`)
- `/products/[slug]` — Product details page with gallery, SKU, specifications, pack sizes, variants, configurable wholesale supply block, related products, and pre-filled enquiry form
- `/manufacturing` — Manufacturing & Quality Assurance showcase (editable via CMS)
- `/about` — Brand story, mission, vision, heritage, values, commitment & future
- `/why-choose-us` — Retail & wholesale partner strengths
- `/wholesale` — B2B Wholesale & Distributor Portal + full B2B enquiry form
- `/contact` — Contact info, WhatsApp trade link, map embed, and inquiry form
- `/api/catalogue/pdf` — Live downloadable PDF product catalogue
- `/sitemap.xml` & `/robots.txt` — Dynamic SEO sitemap & crawler rules

### Secure Admin & CRM (`/admin`)
- `/admin/login` — Staff authentication
- `/admin` — Overview KPIs, 6-month enquiry trends, recent enquiries & product updates
- `/admin/products` — Full Product CRUD, multi-image upload/reorder/primary select, wholesale visibility controls, SEO metadata, and Super-Admin-only internal notes
- `/admin/categories` — Categories & subcategories CRUD with guarded deletion
- `/admin/enquiries` — Internal CRM (search, type/status/date filters, status pipeline, lead assignment, internal notes, CSV export)
- `/admin/content` — CMS editor for homepage sections, manufacturing stages, testimonials, contact settings, social URLs, and SEO defaults
- `/admin/catalogue` — PDF catalogue preview & export summary
- `/admin/users` — Super Admin staff account creation & role assignment (`super_admin`, `content_manager`, `sales_manager`)

## Guides

- [Installation & Deployment Guide](./docs/INSTALLATION_AND_DEPLOYMENT.md)
- [Admin Setup & Role Guide](./docs/ADMIN_SETUP_GUIDE.md)
- [Environment Variables Example](./.env.example)
- [Database Migrations](./supabase/migrations/)
