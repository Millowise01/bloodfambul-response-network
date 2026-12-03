-- Demo staff roles for the fictional BloodFambul workspace.
-- Not a migration: run it once AFTER creating the four users in
-- Supabase Auth (Dashboard > Authentication > Users > Add user, "Auto confirm"):
--   anc@demo.bf, ward@demo.bf, bank@demo.bf, admin@demo.bf
-- all with the same strong password, stored only as DEMO_PASSWORD in your .env.
-- The on-insert trigger (new_profile) has already created each profile row.
-- Safe to re-run: roles are upserted and each user keeps exactly one role.

BEGIN;

WITH demo(email, full_name, role, facility_id) AS (
  VALUES
    ('anc@demo.bf',   'Demo ANC Midwife',  'anc_midwife'::public.app_role,  '00000000-0000-4000-8000-000000000002'::uuid), -- Demo PHU East (ANC clinic of the demo women)
    ('ward@demo.bf',  'Demo Ward Midwife', 'ward_midwife'::public.app_role, '00000000-0000-4000-8000-000000000001'::uuid), -- Demo Maternity Hospital (delivery facility)
    ('bank@demo.bf',  'Demo Blood Bank',   'blood_bank'::public.app_role,   '00000000-0000-4000-8000-000000000001'::uuid),
    ('admin@demo.bf', 'Demo Administrator','admin'::public.app_role,        '00000000-0000-4000-8000-000000000001'::uuid)
), users AS (
  SELECT u.id, d.* FROM demo d JOIN auth.users u ON lower(u.email) = d.email
), profiles AS (
  UPDATE public.profiles p SET full_name = users.full_name, facility_id = users.facility_id
  FROM users WHERE p.id = users.id
  RETURNING p.id
), cleared AS (
  -- bf_action reads one role per user; drop any other role first.
  DELETE FROM public.user_roles r USING users WHERE r.user_id = users.id AND r.role <> users.role
  RETURNING r.user_id
)
INSERT INTO public.user_roles(user_id, role)
SELECT id, role FROM users
ON CONFLICT (user_id, role) DO NOTHING;

-- Check: expect 4 rows, each with a role and a facility.
SELECT u.email, r.role, f.name AS facility
FROM auth.users u
JOIN public.profiles p ON p.id = u.id
LEFT JOIN public.user_roles r ON r.user_id = u.id
LEFT JOIN public.facilities f ON f.id = p.facility_id
WHERE u.email LIKE '%@demo.bf'
ORDER BY u.email;

COMMIT;
