-- ============================================================
-- Nilam Realty Holdings — development seed data
-- ============================================================
--
-- IMPORTANT: Supabase Auth users cannot be created from plain SQL in a
-- supported way. Create them first, then run this file.
--
-- 1. Create the ADMIN user in the Supabase Dashboard:
--      Authentication → Users → Add user
--      Email:    admin@nilamrealty.lk
--      Password: choose a strong password (never commit it)
--      ✔ Auto-confirm email
--
-- 2. (Optional, for demo data) Create one OWNER user the same way:
--      Email:    owner@example.com
--      Password: choose securely
--      ✔ Auto-confirm email
--
--    The handle_new_user trigger creates a public.profiles row for each.
--
-- 3. Promote the admin account:

update public.profiles
set role = 'admin',
    full_name = 'Nilam Realty Admin',
    verification_status = 'verified'
where email = 'admin@nilamrealty.lk';

-- 4. The rest of this file seeds demo listings for the owner account
--    created in step 2. It is safe to skip in production.

do $$
declare
  demo_owner uuid;
begin
  select id into demo_owner
  from public.profiles
  where email = 'owner@example.com';

  if demo_owner is null then
    raise notice 'No owner@example.com profile found — skipping demo seed.';
    return;
  end if;

  update public.profiles
  set full_name = 'Nimal Perera',
      phone = '+94 77 555 1234',
      whatsapp = '+94 77 555 1234',
      owner_type = 'individual',
      district = 'Colombo',
      city = 'Malabe',
      verification_status = 'verified'
  where id = demo_owner;

  -- Published + featured property
  insert into public.properties (
    owner_id, title, slug, type, purpose, price, price_label,
    district, city, address_summary, land_size, land_unit,
    road_access, description, short_description,
    features, amenities, legal_checklist, nearby_places,
    status, is_verified, is_featured, featured_status,
    featured_activated_at, featured_expires_at,
    views_count, published_at
  ) values (
    demo_owner,
    'Prime Residential Land in Malabe',
    'prime-residential-land-in-malabe-seed',
    'land', 'sale', 18500000, 'Rs. 18.5M',
    'Colombo', 'Malabe', 'Close to SLIIT campus, Malabe',
    12.5, 'Perches',
    '20 ft paved road',
    'A rectangular, level residential block in fast-growing Malabe with clear title and utilities at the boundary.',
    'Level residential block near SLIIT with clear title.',
    array['Level land', 'Clear title', 'Water & electricity at boundary'],
    array['Electricity', 'Water', 'Fibre internet'],
    '{"deedAvailable": true, "surveyPlanAvailable": true, "clearTitle": true, "roadAccess": true, "electricity": true, "water": true, "bankLoanEligible": true}'::jsonb,
    '[{"name": "SLIIT Campus", "distance": "1.2 km"}, {"name": "Malabe Town", "distance": "2 km"}]'::jsonb,
    'published', true, true, 'featured_active',
    now() - interval '5 days', now() + interval '25 days',
    1280, now() - interval '10 days'
  );

  -- Published, not featured
  insert into public.properties (
    owner_id, title, slug, type, purpose, price, price_label,
    district, city, address_summary, bedrooms, bathrooms, parking,
    road_access, description, short_description,
    status, is_verified, views_count, published_at
  ) values (
    demo_owner,
    'Two-Storey House in Kadawatha',
    'two-storey-house-in-kadawatha-seed',
    'house', 'rent', 165000, 'Rs. 165K / month',
    'Gampaha', 'Kadawatha', 'Quiet lane off Kandy Road',
    4, 3, 2,
    'Private lane',
    'A well-maintained two-storey family home minutes from the Kadawatha interchange.',
    'Four-bedroom family home near the expressway entrance.',
    'published', true, 380, now() - interval '20 days'
  );

  -- Pending review (for the admin approval demo)
  insert into public.properties (
    owner_id, title, slug, type, purpose, price, price_label,
    district, city, address_summary, land_size, land_unit,
    description, short_description, status
  ) values (
    demo_owner,
    'Investment Land in Homagama',
    'investment-land-in-homagama-seed',
    'investment', 'sale', 9800000, 'Rs. 9.8M',
    'Colombo', 'Homagama', 'Near proposed tech city zone',
    20, 'Perches',
    'Flat investment block close to the Homagama technology city development area.',
    'Investment block near the tech city zone.',
    'pending_review'
  );

  -- Featured request awaiting verification (payment_sent)
  insert into public.featured_listing_requests (
    property_id, owner_id, amount, currency, status,
    payment_method, payment_reference, payment_sent_at
  )
  select id, demo_owner, 1000, 'LKR', 'payment_sent',
         'bank_deposit', 'NRH-FEATURED-SEED1', now() - interval '2 hours'
  from public.properties
  where slug = 'two-storey-house-in-kadawatha-seed';

  update public.properties
  set featured_status = 'payment_sent'
  where slug = 'two-storey-house-in-kadawatha-seed';

  -- Example inquiries
  insert into public.inquiries (
    property_id, buyer_name, buyer_phone, buyer_email, message, status
  )
  select id, 'Kasun Fernando', '+94 71 222 3344', 'kasun@example.com',
         'Is the price negotiable? I can visit this weekend.', 'new'
  from public.properties
  where slug = 'prime-residential-land-in-malabe-seed';

  insert into public.inquiries (
    property_id, buyer_name, buyer_phone, buyer_whatsapp, message, status
  )
  select id, 'Dilani Weerasinghe', '+94 76 888 9900', '+94 76 888 9900',
         'Looking for a long-term rental for my family.', 'contacted'
  from public.properties
  where slug = 'two-storey-house-in-kadawatha-seed';

  raise notice 'Demo seed complete.';
end $$;
