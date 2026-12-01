# Admin Setup & Operations Guide — Sundaram

## 1. Creating the First Super Admin

1. Open your Supabase Dashboard → **Authentication → Users → Add User** and create your primary administrator email + strong password (check **Auto Confirm User**).
2. Copy the new user's `UUID`.
3. Open **SQL Editor** in Supabase and run:

```sql
-- Replace <USER_UUID> with the auth.users id from step 2
insert into public.profiles (id, email, full_name, is_active)
select id, email, coalesce(raw_user_meta_data ->> 'full_name', 'Sundaram Super Admin'), true
from auth.users
where id = '<USER_UUID>'
on conflict (id) do update set is_active = true;

insert into public.user_roles (user_id, role)
values ('<USER_UUID>', 'super_admin')
on conflict (user_id, role) do nothing;
```

4. Sign in at `/admin/login`.

## 2. Role Permissions

| Role | Capabilities |
| :--- | :--- |
| `super_admin` | Full access: Products, Categories, Enquiries CRM, CMS & Site Settings, Catalogue PDF, Staff & Role Management, and private Internal Manufacturing Notes |
| `content_manager` | Products, Categories, Subcategories, Image Uploads, Homepage/About/Manufacturing CMS, Testimonials, Catalogue PDF |
| `sales_manager` | Dashboard Overview, Enquiries CRM (view leads, update status, assign leads, add internal notes, export CSV), Catalogue PDF |

All role checks are enforced server-side (`requireStaffUser`) and at the database level via PostgreSQL Row Level Security (`private.has_any_role`).

## 3. Configuring Placeholder Business Details

Before going live, sign in as **Super Admin** or **Content Manager** and visit `/admin/content` → **Contact, Social & SEO Settings** to replace all placeholder fields:

- **Phone** & **WhatsApp** number (in international format, e.g., `+9198XXXXXXXX`)
- **Business Email** & **Manufacturing / Trade Office Address**
- **Google Maps Embed URL** (optional iframe embed on `/contact`)
- **Social Media URLs** (Instagram, Facebook, LinkedIn, YouTube)
- **About Us Story** (`/admin/content` → **Homepage, About & Wholesale Copy** → `about_story`) with verified founding year and heritage story
- **Testimonials** (`/admin/content` → **Testimonials**) — replace sample partner entries with real approved retailer/distributor quotes
