# Neha Lehenga Collection — Supabase setup (Phases 3 and 4)

This project uses only the Supabase browser SDK and public project key. Never put a `service_role` key or database password in a `VITE_` variable or source file. No Supabase project or account was created as part of this code change.

## 1. Create a free project

Create a Supabase project on the Free plan. Keep the project in the Free organization and do not enable paid add-ons. Free plan quotas and service behavior can change; check the current [Supabase pricing page](https://supabase.com/pricing) and [billing documentation](https://supabase.com/docs/guides/platform/billing-on-supabase) before relying on a limit.

The current Free plan lists two active projects, 500 MB database size per project, 1 GB file storage, 50,000 monthly active users, and 5 GB each of cached and uncached egress. Low-activity Free projects may pause after a week, and Free does not include automatic database backups. Product photos share the file storage quota. These limits are controlled by Supabase and are not increased by this app.

## 2. Configure local environment

Copy `.env.example` to `.env` and fill in the project URL and a **public** key from Project Settings → API Keys. Prefer the publishable key; older projects may use the legacy anon key. The app accepts either:

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-public-publishable-key
VITE_SUPABASE_ANON_KEY=
VITE_WHATSAPP_NUMBER=
VITE_DEMO_MODE=true
```

For a configured Supabase project, the live database takes precedence over demo mode. `VITE_DEMO_MODE=true` only enables visibly labeled local samples when running Vite in development without Supabase credentials. It cannot enable demos in a production build. Keep `.env` out of Git; `.gitignore` already ignores it. Restart Vite after changing env values.

## 3. Run the SQL setup

Open the Supabase SQL Editor and run [`supabase/schema.sql`](../supabase/schema.sql) using the project owner’s dashboard session. It creates:

- `public.products`, including validation, timestamps, indexes, and soft-archive state.
- `public.admin_users`, an authorization allowlist with no client write policy.
- `public.is_admin()`, a narrowly scoped database function used by RLS.
- The public `product-images` bucket, restricted to JPEG, PNG, and WebP and 2 MB per object.
- RLS policies for active public catalog reads and admin product/image operations.

The SQL is designed to be safe to rerun for this initial schema. Do not disable RLS to resolve errors. Check the SQL editor output for failures before continuing.

## 4. Create and authorize the owner account

1. In Authentication → Users, manually add the owner’s email and password. Confirm the email if the project requires it. The site does not expose public registration.
2. Copy the owner user UUID from the Users page.
3. In the SQL Editor, insert that UUID into the allowlist:

   ```sql
   insert into public.admin_users (user_id)
   values ('PASTE-OWNER-USER-UUID-HERE')
   on conflict (user_id) do nothing;
   ```

Only a trusted project owner using the dashboard SQL Editor should do this. Do not add an insert policy or expose a role-management UI. A signed-in user can read only their own allowlist row; database product and storage policies separately require `public.is_admin()`.

## 5. Verify bucket and policies

The schema creates/updates the `product-images` bucket with public reads, a 2 MB object limit, and only `image/jpeg`, `image/png`, or `image/webp` MIME types. Public read is intentional for catalog photos. Insert, update, and delete policies require an authenticated allowlisted admin. The app uses unique upload paths and does not delete old photo objects when removing their product reference.

The form limits each product to five images and compresses oversized images in the browser where supported. The database also rejects more than five image paths. Storage rules are authoritative for the 2 MB and MIME limits.

## 6. Add the first real lehenga

Sign in at `/admin/login`, then use the dashboard’s Add New Lehenga action. Enter owner-confirmed details and authorized shop photos. The form uploads photos first and inserts/updates the product only after successful uploads. If product saving fails, it attempts to remove the newly uploaded objects. A successful WhatsApp enquiry still needs a manual date and booking confirmation from the shop.

The Phase 2 sample records remain only in `src/data/products.js` for explicit development demo mode; they are not seeded into Supabase. With Supabase configured, the public homepage and catalog read active database products only. Database failures show an error rather than replacing live data with samples.

## 7. Basic backup guidance

Free projects do not include automatic database backups. Periodically export product rows using a trusted local PostgreSQL client such as `pg_dump`, or export the `products` table from the dashboard. Keep any database connection string private and store exports somewhere access-controlled. Download product image objects separately from Storage and preserve their paths; a database export contains paths, not image bytes. Test that both the data and photos can be restored. Do not put backup files or credentials in the website repository.

## 8. Apply the Phase 4 booking migration

After the existing Phase 3 schema is present, open the same project's SQL Editor and run [`../supabase/phase4_bookings.sql`](../supabase/phase4_bookings.sql). It adds `bookings` and `payments`; it does not recreate products, admin users, or images. It reuses `public.is_admin()`. Check that every statement succeeds before opening `/admin/bookings`. The migration installs `btree_gist` for an inclusive date-range exclusion constraint. If the SQL editor reports that this extension is unavailable, stop and resolve it in the project before accepting bookings.

Bookings and payments have RLS enabled. Authenticated admins can read them. Anonymous and non-admin clients receive no rows and cannot write. Booking creation, status changes, and payment recording are only granted through admin-checking database functions. The database rejects overlapping confirmed/picked-up reservations and serializes payments per booking to prevent concurrent overpayment.

The product's existing `is_available` value remains the owner's manual catalog setting. A booking enquiry does not change it. A public-safe view combines that setting with a boolean check for a picked-up rental, so current rentals show unavailable without exposing customer or payment data. Future confirmed reservations are date-specific and do not mark the item currently rented. Until this migration is applied, the catalog falls back to the existing active `products` query and reflects the manual availability field. Verify actual shop availability before confirming a date.

## Manual checks still required

No live database tests were executed in this phase. Verify owner login/logout, non-admin denial, anonymous active-only reads, product create/edit/archive/restore, image uploads and limits, and public collection updates. Also verify the Phase 4 migration, booking overlap rejection, payment overpayment rejection, status transitions, and anonymous/non-admin booking and payment denial using isolated records. These live checks have not been claimed as successful here.
