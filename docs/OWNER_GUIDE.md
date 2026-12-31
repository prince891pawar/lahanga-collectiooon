# Boutique owner guide

## Public catalog

The homepage Discover section reads current catalog products and displays up to eight active, available, photographed products, newest first. Featured products use the existing `is_featured` setting; items already in Discover are excluded. Collection search, category, colour, size, price, availability, sort, and page controls use the catalog returned by Supabase.

## Admin access and products

Open `/admin/login` and sign in with the owner's existing Supabase Auth account. The account must be allowlisted in `public.admin_users`; the website has no public registration or role management. Add and edit products in the admin panel, upload up to five JPEG, PNG, or WebP images, and use the featured and active controls as needed. Archived products remain in the database but are omitted from the public catalog. Use real rental prices and availability in the product record.

## Homepage hero photo

Use the hero setting in the admin panel to preview, upload, replace, and save an approved bridal photograph. It uses the existing public-read/admin-write product image storage bucket and the `site_settings` row. If `site_settings` is missing, an owner must review and manually run the separate [`phase45_homepage_hero.sql`](../supabase/phase45_homepage_hero.sql) migration in Supabase SQL Editor. This repository does not apply migrations automatically.

## Bookings and payments

WhatsApp enquiries do not create reservations. Confirm dates with the customer, then create a booking in Admin. Record only payments the owner has actually verified, and select the correct method/date. Update pickup, return, cancellation, and payment records promptly. The database RPCs and constraints are the final authority; the website's date input checks do not replace them.

## Setup and recovery

Use the [Supabase setup guide](SUPABASE_SETUP.md) and [booking guide](BOOKING_GUIDE.md) for owner setup. Review and, if appropriate, manually run [`phase51_booking_date_validation.sql`](../supabase/phase51_booking_date_validation.sql) to reject past booking pickup dates and future payment dates. Protect the Auth account, public project configuration, and database access. Keep an owner-managed export/backup of database records and uploaded photos in a secure location. This application does not provide a database backup or restore workflow. Test restoration separately before relying on a backup; see [BACKUP_GUIDE.md](BACKUP_GUIDE.md).
