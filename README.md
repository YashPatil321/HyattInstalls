# SmartHome Residential

Website and lead pipeline for SmartHome Residential, the install partner for SolidHauz.
Kitchen and cabinet installs, floating shelves, vanities, entertainment centers,
tile and full bathroom renovations.

One Next.js app:

| Path | What it is |
|---|---|
| `/` | Public site (light theme, ember animations), quote request form |
| `/services/<service>` | A page per service, each with its own quote form |
| `/dashboard` | Owner login → lead pipeline (board + list), lead details, notes, scheduling |
| `/dashboard` → lead → **New quote** | Line-item quote builder: save draft, send by email, or copy / text the link |
| `/q/<token>` | The customer's quote: view, print/PDF, accept (typed signature) or decline |
| `POST /api/partner/leads` | **SolidHauz sends leads here** (Bearer `PARTNER_API_KEY`) |

## The SolidHauz connection

- **SolidHauz → SmartHome:** SolidHauz posts a lead to `POST /api/partner/leads` with
  `Authorization: Bearer <PARTNER_API_KEY>` and
  `{ external_id, name, phone, email, address, zip, service, message, note, sent_by }`.
  It shows up on the board tagged **SolidHauz**. Re-sending the same `external_id`
  returns the existing lead instead of making a duplicate.
  `GET /api/partner/leads?external_id=…` returns where it stands.
- **SmartHome → SolidHauz:** stage moves, quotes sent and accepted, and install dates on
  SolidHauz leads are posted to `SOLIDHAUZ_WEBHOOK_URL` with the same key, so the
  SolidHauz team sees progress on their side.

Service keys: `kitchen-installation`, `cabinet-installation`, `floating-shelves`,
`bathroom-vanities`, `entertainment-centers`, `tile`, `bathroom-renovation`, `closets-built-ins`.

## Pipeline

New → Contacted → Site visit → Quoted → Scheduled → Completed (or Lost). Drag cards
between columns or use the stage buttons on a lead. Sending a quote moves the lead to
Quoted; the customer accepting it moves it to Scheduled and sets the job value.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000, dashboard password "smarthome" in dev
```

Without Supabase settings, development stores data in `.data/db.json`. Production
needs Supabase: create a project, run `supabase/migrations/0001_init.sql` in its SQL
editor, then set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

## Deploy (Vercel)

Import the repo, set the variables from `.env.example` (at minimum `DASHBOARD_PASSWORD`,
`SESSION_SECRET`, the Supabase pair, `PARTNER_API_KEY`, `NEXT_PUBLIC_SITE_URL`), deploy,
and point the domain at it.

## Gallery

Owner → Dashboard → **Gallery**: drag in photos (resized in the browser), tag each with a service, caption it, star it, reorder or delete it.

- Starred photo → top of the home page. Photos tagged with a service → that service's card and page.
- All photos → `/gallery`. The home page gallery section stays hidden until there's at least one photo.
- Until then the site shows SolidHauz cabinet renders.

Storage: run `supabase/migrations/0002_gallery.sql`. It creates the `gallery_photos` table and a public `gallery` storage bucket. Without Supabase (dev), files go to `.data/uploads`.

## Spam protection on the quote form

Every request must pass a check. Out of the box it's a small math question. The answer is signed server-side with `SESSION_SECRET` and each challenge works once.

For Cloudflare Turnstile instead, add `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. Both are free from the Cloudflare dashboard.
