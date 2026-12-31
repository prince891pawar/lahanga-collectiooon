# Project Status

## Implemented

- Phase 1–2: responsive bilingual brand homepage, public collection, filters, and product details.
- Phase 3: Supabase catalog and admin product management, allowlist auth checks, secure storage integration, archive/restore, and featured control.
- Phase 4: booking and payment management through guarded Supabase RPCs; WhatsApp enquiries remain enquiries and do not create reservations.
- Phase 4.5: Neha Lehenga Collection identity, approved local bridal photographs, editable homepage hero image, and footer Admin Login link.
- Phase 5.1–5.3 code work: live homepage Discover catalog, de-duplicated featured products, collection pagination, image upload optimization, admin route chunking, SEO metadata, and Cloudflare Pages static configuration.

## Local verification

- `npm test`: pure utility tests for filters/sort, homepage product selection, pagination, pricing, WhatsApp URL encoding, and pending rental balance.
- `npm run build`: production Vite build.
- `git diff --check`: whitespace check for tracked changes; untracked files are not covered by Git's standard diff check.
- `npm run preview -- --host 127.0.0.1`: local built app shell and SPA fallback smoke check.

Actual command results are recorded in [`docs/FINAL_TEST_REPORT.md`](docs/FINAL_TEST_REPORT.md) after the final verification run.

## Pending owner verification

- No live database migration was run. Confirm the owner's schema includes `public_products`, `public.is_admin()`, booking/payment tables and RPCs, and `site_settings`; apply reviewed SQL manually where required.
- Supabase RLS, storage policies, admin allowlist, booking overlap, payment limits, and hero persistence require verification against an isolated configured Supabase project.
- Browser visual and interaction checks at mobile/tablet/desktop widths remain pending because a browser automation runtime is unavailable here.
- No lint script is configured. No deployment was performed.

## Configuration and security notes

- `.env` was not read or modified. `.env.example` holds blank public Supabase settings and demo mode is disabled by default.
- Never place a service-role key or database password in a Vite `VITE_` variable.
- Supabase migrations are manual only. The site does not create, reset, or mutate live records during build/preview.
- Cloudflare Pages deployment details are in [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md); boutique workflows are in [`docs/OWNER_GUIDE.md`](docs/OWNER_GUIDE.md).
