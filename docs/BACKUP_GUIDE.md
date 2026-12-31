# Backup and restore guide

This application does not make database backups or restore data. The boutique owner is responsible for exports and recovery. Do not use a production export as a test database without protecting customer names, phone numbers, booking details, and payment records.

## What to protect

- Supabase database records, including products, settings, bookings, and payments.
- The `product-images` Storage bucket, including product and homepage hero files.
- Supabase project configuration needed to reconnect the application (project URL and public client key only). Keep owner credentials and database credentials in a password manager; never add them to this repository or a `VITE_` variable.

## Owner-managed backup

1. Check the current Supabase dashboard, plan, and official backup/export options before relying on automated backups. Availability depends on the project plan and provider settings.
2. For a manual database export, follow the current Supabase [database backups guide](https://supabase.com/docs/guides/platform/backups) and [database import/export guide](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore). If the dashboard does not provide the required export on the current plan, use an owner-controlled PostgreSQL export tool configured with the project's database connection; never paste credentials into a public ticket or this repo.
3. Download or copy Storage objects using an owner-authorized method. A SQL dump alone does not preserve the binary image files.
4. Store exports encrypted, restrict access to the owner, and keep a separate copy outside the Supabase project. Record the export date and project identity without placing secrets in the record.
5. Verify that the files are readable and periodically rehearse restore into a separate non-production project. Confirm schema/migrations, product-image paths, settings, and booking/payment relationships before relying on a restore.

Never reset the live database to test recovery. Avoid editing or deleting live records as part of backup verification. Check the provider's current retention, pricing, and plan limits before use; this project does not add paid backup services.
