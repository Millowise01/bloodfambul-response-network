-- Security fix (Supabase advisor: anon_security_definer_function_executable).
-- New functions get EXECUTE for PUBLIC by default. Earlier migrations revoked
-- anon explicitly but not PUBLIC, so anon could still call these SECURITY
-- DEFINER helpers via /rest/v1/rpc (e.g. has_role could probe any user's role).
-- Explicit grants to authenticated / service_role are kept; RLS policies that
-- call these helpers run as authenticated and are unaffected.
REVOKE EXECUTE ON FUNCTION
  public.bf_template(text, text),
  public.can_request(uuid),
  public.can_woman(uuid),
  public.has_role(uuid, public.app_role),
  public.staff_facility()
FROM PUBLIC, anon;

-- Future functions created by postgres (the migration role) no longer get
-- EXECUTE for PUBLIC. The PUBLIC grant is a built-in global default, which a
-- per-schema "IN SCHEMA public" REVOKE cannot remove (PostgreSQL docs,
-- ALTER DEFAULT PRIVILEGES), so this uses the global form.
-- Consequence: every new function needs an explicit GRANT EXECUTE ... TO
-- authenticated (or service_role) in its migration.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
