# Neha Lehenga Collection

A premium bilingual lehenga rental boutique website for Neha Lehenga Collection in Navegaon. The public catalog uses Supabase or an explicitly enabled local demo mode. Admin access uses Supabase email/password authentication and the database allowlist.

Brand tagline: **Wear Royalty. Rent Elegance.**

## Start locally

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env` and enter owner-provided configuration. `VITE_SUPABASE_URL` and either `VITE_SUPABASE_PUBLISHABLE_KEY` or the legacy `VITE_SUPABASE_ANON_KEY` configure the browser client. Never put a service-role key or database password in frontend configuration. `VITE_DEMO_MODE=true` enables clearly marked samples only in Vite development and only when Supabase is not configured. Production builds ignore demo mode.

`VITE_WHATSAPP_NUMBER` accepts country code plus digits. `VITE_SHOP_ADDRESS` and `VITE_OPENING_HOURS` are optional. The local `.env` is ignored by Git.

## Current functionality

- Homepage Discover section selects up to eight live active, available products with photos, newest first. The featured section retains the admin `is_featured` control and avoids repeating Discover items.
- Collection catalog provides search, category, colour, size, rental price, availability, sorting, actual count, and 24-item pagination.
- Admin includes product and image management, booking/payment management, and homepage hero image controls.
- Responsive bilingual public pages and English/Hindi admin strings.

## Supabase setup

Read [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md) before creating/configuring a project. Apply [`supabase/schema.sql`](supabase/schema.sql) manually in Supabase SQL Editor, create the owner in Supabase Auth, then add the owner's UUID to `public.admin_users`. Apply [`supabase/phase4_bookings.sql`](supabase/phase4_bookings.sql) and [`supabase/phase45_homepage_hero.sql`](supabase/phase45_homepage_hero.sql) manually when appropriate. The optional [`phase51_booking_date_validation.sql`](supabase/phase51_booking_date_validation.sql) updates the guarded booking/payment RPCs to reject past pickup dates and future payment dates. Review it against the live project's current function definitions before applying. No website route runs migrations.

Admin routes include `/admin/login`, `/admin/dashboard`, product management, and booking management. The website has no public registration or role-management UI. RLS and guarded RPCs protect database operations independently of the interface.

## Checks and deployment preparation

Run `npm test`, `npm run build`, and `git diff --check`. There is no lint script. Cloudflare Pages preparation uses build command `npm run build` and output directory `dist`; it has not been deployed. Live Supabase security and browser/device checks still require an owner-configured test project and browser. See [`docs/FINAL_TEST_REPORT.md`](docs/FINAL_TEST_REPORT.md), [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md), [`docs/OWNER_GUIDE.md`](docs/OWNER_GUIDE.md), and [`docs/BACKUP_GUIDE.md`](docs/BACKUP_GUIDE.md).
