CREATE TABLE public.children(id uuid primary key default gen_random_uuid(),full_name text not null,age integer not null check(age between 0 and 17),sex text not null check(sex in ('male','female')),blood_group text not null default 'unknown',rh text not null default 'unknown',guardian_name text not null,guardian_phone text not null,facility_id uuid not null references public.facilities(id),notes text,consent_given boolean not null default false,created_by uuid,created_at timestamptz not null default now());
GRANT SELECT ON public.children TO authenticated; GRANT ALL ON public.children TO service_role;
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
CREATE POLICY children_read ON public.children FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'::app_role) OR ((public.has_role(auth.uid(),'anc_midwife'::app_role) OR public.has_role(auth.uid(),'ward_midwife'::app_role)) AND facility_id=public.staff_facility()));
CREATE FUNCTION public.bf_register_child(payload jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE role_name text; c public.children; fac uuid;
BEGIN
 SELECT role::text INTO role_name FROM public.user_roles WHERE user_id=auth.uid();
 IF role_name IS NULL OR role_name NOT IN ('anc_midwife','ward_midwife','admin') THEN RAISE EXCEPTION 'Not permitted'; END IF;
 IF coalesce((payload->>'consent')::boolean,false) IS NOT TRUE THEN RAISE EXCEPTION 'Guardian consent is required'; END IF;
 fac=(payload->>'facility_id')::uuid;
 IF role_name<>'admin' AND fac IS DISTINCT FROM public.staff_facility() THEN RAISE EXCEPTION 'Use your own facility'; END IF;
 INSERT INTO public.children(full_name,age,sex,blood_group,rh,guardian_name,guardian_phone,facility_id,notes,consent_given,created_by)
 VALUES(trim(payload->>'full_name'),(payload->>'age')::int,payload->>'sex',payload->>'blood_group',payload->>'rh',trim(payload->>'guardian_name'),regexp_replace(trim(payload->>'guardian_phone'),'[\s()-]','','g'),fac,nullif(trim(payload->>'notes'),''),true,auth.uid()) RETURNING * INTO c;
 INSERT INTO public.audit_log(user_id,action,table_name,record_id) VALUES(auth.uid(),'register_child','children',c.id);
 RETURN jsonb_build_object('id',c.id);
END $$;
REVOKE EXECUTE ON FUNCTION public.bf_register_child(jsonb) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.bf_register_child(jsonb) TO authenticated;