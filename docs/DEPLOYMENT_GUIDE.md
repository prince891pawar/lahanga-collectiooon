# Cloudflare Pages deployment preparation

Deployment is intentionally not performed by this guide. Use the existing repository and a Cloudflare Pages project owned by the boutique.

## Build settings

- Framework preset: Vite (or none if the UI asks for a preset)
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: project root containing `package.json`
- Production branch: choose the repository's intended branch in Cloudflare

The `public/_redirects` and `public/_headers` files are copied into `dist` by Vite. The redirect supports React Router deep links. The headers set basic browser protections and long-lived caching for fingerprinted assets. Verify the resulting response headers and route behavior in the Pages preview after a human initiates deployment. See Cloudflare's [build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/), [redirects](https://developers.cloudflare.com/pages/configuration/redirects/), and [headers](https://developers.cloudflare.com/pages/configuration/headers/) documentation.

## Environment variables

Configure only values supplied by the owner in Pages project settings:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (preferred) or `VITE_SUPABASE_ANON_KEY` (legacy)
- `VITE_WHATSAPP_NUMBER` (international digits, e.g. country code and number)
- `VITE_SHOP_ADDRESS` and `VITE_OPENING_HOURS` (optional)
- `VITE_DEMO_MODE=false`

Never configure a service-role key or database password in a frontend `VITE_` variable. The current brand domain was not provided, so the Open Graph image is a root-relative path; set an absolute public image URL and canonical URL after the owner selects the final domain. Confirm Supabase allowed redirect URLs and site URL for that domain before enabling admin login.

## Before a production release

1. Run `npm test`, `npm run build`, and `git diff --check` from a clean checkout.
2. Configure environment values in Cloudflare and verify they are available during the build.
3. Confirm the production Supabase schema and migrations through the owner's change process; do not use the browser app as a migration tool.
4. Inspect public pages, collection links, mobile breakpoints, image loading, WhatsApp links, and admin login in the Cloudflare preview.
5. Verify RLS, storage permissions, booking conflicts, and payment limits using non-production records.
6. Review logs and response headers. Keep the `noindex` metadata on admin pages as an indexing hint only; authentication remains the access control.

The project has no paid service integration. Cloudflare and Supabase plan availability, limits, or charges are controlled by their providers and should be reviewed by the account owner before use.
