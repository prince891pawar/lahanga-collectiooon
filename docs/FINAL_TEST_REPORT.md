# Phase 5.1–5.3 verification record

This report separates checks performed against repository code from checks that need a configured Supabase project or deployed preview. No deployment, SQL execution, database reset, or live record change was performed.

## Local checks

- `npm test`: passed, 5 tests and 0 failures. Coverage includes catalog filters/sort, homepage product selection, pagination, price formatting, WhatsApp URL encoding, and pending rental balance calculation.
- `npm run build`: passed. Vite transformed 1,652 modules; main JS is 470.72 kB (135.03 kB gzip), with admin route chunks split out. No build size warning was emitted.
- `git diff --check`: passed on the final tracked diff. Git warns that some files use LF and will be normalized to CRLF in this Windows checkout; no whitespace errors remain.
- `npm run preview -- --host 127.0.0.1`: passed local HTTP smoke checks: `/`, `/collection`, and `/admin/login` each returned 200 and the React app root. Vite preview does not emulate Cloudflare response headers or redirects.
- `npm run lint`: not configured (confirmed from `npm run` output).

## Static review

- Product and storage writes continue to rely on existing `public.is_admin()` policies; public catalog access is limited by the existing schema/view. No RLS policy is disabled or altered here.
- Booking/payment reads and mutations remain behind existing admin authorization and guarded RPCs. Local source review is not a substitute for testing RLS and concurrent requests against an isolated Supabase project.
- `.env` was not read or changed. `.env.example` contains blank project credentials and disables demo inventory by default.
- Admin route modules are lazy loaded. Public metadata is in `index.html`; admin pages set `noindex,nofollow` client-side. Search bots may read the static initial metadata before React loads, so never treat robots metadata as access control.
- Cloudflare Pages configuration files are in `public/`. Confirm the deployed host supports the included `_redirects` and `_headers` rules and inspect actual response headers after publishing.

## Not verified here

- Supabase SQL migrations, owner/admin/non-admin RLS behavior, storage upload policy, booking conflicts, payment RPC behavior, and persistence across auth sessions require the owner's configured test project. The Supabase CLI and a safe test project are not configured in this workspace.
- The connected database's migration state and presence of `public.site_settings` could not be inspected. `phase45_homepage_hero.sql` and `phase51_booking_date_validation.sql` are provided for manual review/application; neither was executed. The latter adds server-side past-pickup and future-payment date checks while preserving the existing admin checks and RPC grants.
- Visual checks at 360, 390, 768, 1024, and 1440 CSS pixels require a real browser. Browser automation is unavailable in this environment; responsive behavior was reviewed in source/CSS only.
- No lint command is configured. The repository does not add a lint dependency.

Do not describe the unverified items above as passed. Run the manual steps in [OWNER_GUIDE.md](OWNER_GUIDE.md) before using admin workflows with real customers.
