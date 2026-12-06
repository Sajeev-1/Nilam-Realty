# Supabase setup — Nilam Realty Holdings

## 1. Create the project

1. Go to [supabase.com](https://supabase.com) → **New project**.
2. Pick a strong database password and a region close to your users.
3. Wait for provisioning to finish.

## 2. Environment variables

Copy `.env.local.example` to `.env.local` and fill in (Dashboard →
**Settings → API**):

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>   # server-side only, never NEXT_PUBLIC
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_ADMIN_LOGIN_EMAIL=admin@nilamrealty.lk
```

The app currently uses only the anon key + RLS; the service role key is
reserved for future server-side jobs and must never be exposed to the
browser.

## 3. Run the migration

Dashboard → **SQL Editor** → paste the contents of
`supabase/migrations/0001_initial_schema.sql` → **Run**.

(Or with the CLI: `npx supabase db push` after `npx supabase link`.)

This creates all enums, tables, triggers, admin RPC functions, public
privacy views, and RLS policies.

## 4. Create the admin user

1. Dashboard → **Authentication → Users → Add user**.
2. Email: `admin@nilamrealty.lk` (must match `NEXT_PUBLIC_ADMIN_LOGIN_EMAIL`).
3. Choose a strong password. Tick **Auto-confirm email**.
4. The `handle_new_user` trigger creates a `profiles` row automatically.

## 5. Promote the admin profile

SQL Editor:

```sql
update public.profiles
set role = 'admin',
    full_name = 'Nilam Realty Admin',
    verification_status = 'verified'
where email = 'admin@nilamrealty.lk';
```

Optionally run `supabase/seed.sql` afterwards for demo data (see the
comments inside it — it expects an `owner@example.com` auth user).

## 6. Configure Auth URLs

Dashboard → **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000` (your production domain later)
- **Redirect URLs:**
  - `http://localhost:3000`
  - `http://localhost:3000/reset-password`
  - `https://your-production-domain.com`
  - `https://your-production-domain.com/reset-password`

Email confirmation for signups is controlled under **Authentication →
Sign In / Up → Email**. The app handles both modes: with confirmation on,
new owners see a "check your email" screen; with it off, they land in the
dashboard immediately.

## 7. Test owner signup

1. `npm run dev` → open `/login` → **Sign Up** tab.
2. Register with a real inbox (or disable email confirmation for local dev).
3. After sign-in you should land on `/owner/properties/new`.
4. `profiles` should show a new row with `role = 'owner'`.

## 8. Test admin login

1. Open `/login?mode=admin` (or type username `admin` on the normal form).
2. `admin` maps to `NEXT_PUBLIC_ADMIN_LOGIN_EMAIL`; sign in with the
   password from step 4.
3. You should land on `/admin`. A non-admin account attempting admin mode
   is signed out with "This account does not have admin access."

## 9. How RLS protects the data

- **profiles** — a user can read/update only their own row (and cannot
  change `role` or `verification_status`); admins can manage all rows;
  anonymous users have no access at all.
- **properties** — anyone can read *published* rows; owners can read and
  edit their own; insert/update triggers force safe values so an owner can
  never self-publish, self-verify, or self-feature — those transitions
  only happen through admin-only RPCs (`publish_property`,
  `reject_property`, `activate_featured_listing`, `reject_featured_listing`).
- **property_images** — public read only for published properties; owners
  manage images on their own listings.
- **inquiries** — anyone can create one for a published property, but only
  admins can read them, so buyer contact details stay private. Owners see
  only aggregate counts.
- **featured_listing_requests** — owners see/manage their own requests
  (payment info only); activation/rejection is admin-only. No public read.
- **admin_activity_logs** — admin-only.

## 10. How the public views prevent contact exposure

Public pages read exclusively from `published_properties_public` and
`published_property_images_public`. These views:

- contain **no owner columns** other than nothing — they never join
  `profiles`, so a phone number or email cannot leak through them even if
  page code changes;
- only include rows where `status = 'published'`.

The public UI shows only Nilam Realty Holdings business contact details
(from env/`lib/constants.ts`).
