# Production checklist — Nilam Realty Holdings

## Environment

- [ ] All values from `.env.local.example` set in the production host's
      environment (never commit `.env.local`).
- [ ] `NEXT_PUBLIC_SITE_URL` set to the production domain (used in auth
      email redirects).
- [ ] `SUPABASE_SERVICE_ROLE_KEY` and `R2_*` secrets configured as
      server-side env vars only.

## Supabase

- [ ] Migration `0001_initial_schema.sql` applied.
- [ ] RLS enabled on all six tables (`select relname from pg_class join
      pg_namespace on relnamespace = pg_namespace.oid where nspname =
      'public' and relkind = 'r' and not relrowsecurity;` returns nothing).
- [ ] Admin account exists, profile `role = 'admin'`,
      `verification_status = 'verified'`.
- [ ] Auth **Site URL** and **Redirect URLs** include the production
      domain and `/reset-password`.
- [ ] Email templates reviewed (Authentication → Emails) — confirm sender
      name/branding.
- [ ] Database backups enabled (paid plans: point-in-time recovery).
- [ ] Demo seed data removed from production (`supabase/seed.sql` is for
      development).

## Cloudflare R2

- [ ] Bucket CORS `AllowedOrigins` updated to the production domain
      (see `docs/r2-cors.md`).
- [ ] Public read via custom domain configured;
      `R2_PUBLIC_BASE_URL` + `NEXT_PUBLIC_R2_PUBLIC_HOSTNAME` match it.
- [ ] Bucket write access remains private (presigned uploads only).
- [ ] Consider a private bucket + presigned GET for payment screenshots.

## Next.js app

- [ ] `next.config.ts` `images.remotePatterns` resolves to the R2 public
      hostname (driven by `NEXT_PUBLIC_R2_PUBLIC_HOSTNAME`).
- [ ] `npm run lint` and `npm run build` pass.
- [ ] Business contact details in `src/lib/constants.ts` / env are the
      real production numbers.

## Privacy verification (critical)

- [ ] Open a published property page logged out: no owner phone, email,
      WhatsApp, or private address anywhere (view page source too).
- [ ] `curl "$SUPABASE_URL/rest/v1/profiles?select=*" -H "apikey: $ANON_KEY"`
      returns an empty array (anon cannot read profiles).
- [ ] Public property REST reads go through
      `published_properties_public` only.

## Access control verification

- [ ] Owner account cannot open `/admin` (redirected to `/owner`).
- [ ] Owner cannot set a listing to `published` via the API (guard trigger
      raises an exception).
- [ ] Owner cannot set `is_featured`/`featured_status = featured_active`
      directly.
- [ ] `/api/r2/presign` returns 401 when logged out, 403 for someone
      else's property, 400 for a 20 MB file or a `.pdf`.

## Operations

- [ ] Uptime/error monitoring in place (e.g. Vercel Analytics + Supabase
      log drains).
- [ ] A scheduled job (or manual admin routine) expires featured listings
      past `featured_expires_at` — currently expiry is stored on the
      property and shown to owners; automatic downgrade is a follow-up
      (Supabase `pg_cron` works well for this).
