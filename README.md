# thuuba invoice

Invoicing app for **thuuba digital**, ported from the Claude Design `Thuuba Invoice.dc.html`
to Next.js (App Router, TypeScript) + Supabase.

Screens: invoice list (stats / filter / search), create (form + live preview), invoice detail
(document + activity timeline), and a design-system reference. Light/dark theme, IDR/USD/EUR
formatting, PPN 11% tax.

## Setup

1. Install deps:
   ```bash
   npm install
   ```

2. Create a Supabase project, then copy env and fill in keys (Project Settings → API):
   ```bash
   cp .env.local.example .env.local
   ```
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — client + server reads.
   - `SUPABASE_SERVICE_ROLE_KEY` — server-only, used by `/app/api` route handlers for writes.

3. Apply the schema and seed. Either paste the files into the Supabase **SQL editor**, or with the
   Supabase CLI linked to your project:
   ```bash
   supabase db push                       # applies supabase/migrations/0001_init.sql
   psql "$DATABASE_URL" -f supabase/seed.sql   # or paste seed.sql in the SQL editor
   ```

4. Run:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000.

Without Supabase env set, the app still builds and runs — the list shows an empty state with a
configuration hint.

## Architecture

- `app/` — routes: `/` list, `/invoices/new` create, `/invoices/[id]` detail, `/design-system`.
  Reads happen in server components; writes go through `app/api/invoices`.
- `lib/money.ts` — currency formatting. `lib/invoice.ts` — types, totals math, badge/logo helpers.
- `lib/supabase/{server,client}.ts` — `@supabase/ssr` clients. `lib/data.ts` — query helpers.
- `components/` — Sidebar, Header, ThemeToggle, list/create/detail UI.
- All styling uses the design's CSS custom properties in `app/globals.css` (`:root` +
  `[data-theme="dark"]`).

## Auth (later)

The schema is auth-ready: `clients`, `invoices`, and `invoice_items` carry nullable `user_id`
columns and RLS is currently **disabled**. To add auth, enable RLS, add `user_id = auth.uid()`
policies, populate `user_id` on insert, and add a login flow (Supabase Auth or NextAuth).
# invoicekilat
