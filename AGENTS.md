# Project guidance

- Keep this a small JavaScript React and Vite application. Do not introduce a separate backend, MongoDB, paid service, or TypeScript without an explicit project change.
- Keep sample products in `src/data/products.js` clearly labeled as demonstration content until real shop data is provided.
- Keep phone number, full address, opening hours, and other unprovided business details configurable or marked as missing. Never invent them.
- WhatsApp links must use encoded messages and stay disabled until `VITE_WHATSAPP_NUMBER` is configured.
- Supabase is optional in the frontend. Only public URL and anon/publishable key may be read from environment variables; never add a service role key.
- Preserve the current simple structure and do not delete existing files without permission.
- Current roadmap: Phase 1: Project Setup and Premium Homepage; Phase 2: Collection and Product Details; Phase 3: Supabase Database and Admin Panel; Phase 4: WhatsApp Booking and Payment Records; Phase 5: Testing and Free Deployment.
