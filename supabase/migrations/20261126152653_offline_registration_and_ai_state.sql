CREATE TABLE public.ai_feature_state(feature text PRIMARY KEY, blocked boolean NOT NULL DEFAULT false, status integer, message text, reason text, updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.ai_feature_state TO service_role;
ALTER TABLE public.ai_feature_state ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.bf_register_queued(payload jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE role_name text; code text; w public.women; d public.donors; item jsonb; new_pledge uuid; facility_name text; added boolean=false; created boolean=false; donor_phone text;
BEGIN
 SELECT role::text INTO role_name FROM public.user_roles WHERE user_id=auth.uid();
 IF role_name IS NULL OR role_name NOT IN ('anc_midwife','admin') THEN RAISE EXCEPTION 'Only ANC midwives and administrators may register women'; END IF;
 IF coalesce((payload->>'consent_given')::boolean,false)=false THEN RAISE EXCEPTION 'Consent is required'; END IF;
 IF role_name<>'admin' AND (payload->>'anc_facility_id')::uuid IS DISTINCT FROM public.staff_facility() THEN RAISE EXCEPTION 'Registration must be at your ANC facility'; END IF;
 code=upper(trim(payload->>'clinic_code'));
 IF code IS NULL OR code !~ '^[A-Z0-9][A-Z0-9-]{2,39}$' THEN RAISE EXCEPTION 'Enter a valid clinic code'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(code,0));
 SELECT * INTO w FROM public.women WHERE clinic_code=code FOR UPDATE;
 IF w.id IS NULL THEN
  INSERT INTO public.women(clinic_code,first_name,age,phone,blood_group,rh,expected_delivery_date,anc_facility_id,delivery_facility_id,consent_given,consent_date)
  VALUES(code,trim(payload->>'first_name'),(payload->>'age')::integer,nullif(payload->>'phone',''),payload->>'blood_group',payload->>'rh',(payload->>'expected_delivery_date')::date,(payload->>'anc_facility_id')::uuid,(payload->>'delivery_facility_id')::uuid,true,now()) RETURNING * INTO w;
  created=true;
 ELSE
  IF NOT public.can_woman(w.id) THEN RAISE EXCEPTION 'Clinic code is already in use'; END IF;
  IF (w.first_name,w.age,w.blood_group,w.rh,w.expected_delivery_date,w.anc_facility_id,w.delivery_facility_id) IS DISTINCT FROM (trim(payload->>'first_name'),(payload->>'age')::integer,payload->>'blood_group',payload->>'rh',(payload->>'expected_delivery_date')::date,(payload->>'anc_facility_id')::uuid,(payload->>'delivery_facility_id')::uuid) THEN RAISE EXCEPTION 'Clinic code already belongs to a different record. Review the pending registration'; END IF;
 END IF;
 SELECT name INTO facility_name FROM public.facilities WHERE id=w.delivery_facility_id;
 FOR item IN SELECT * FROM jsonb_array_elements(coalesce(payload->'donors','[]'::jsonb)) LOOP
  donor_phone=regexp_replace(trim(item->>'phone'),'[[:space:]()-]','','g');
  INSERT INTO public.donors(full_name,phone,relationship,blood_group,rh,group_source,preferred_channel,language)
  VALUES(trim(item->>'full_name'),donor_phone,item->>'relationship',item->>'blood_group',item->>'rh',CASE WHEN item->>'blood_group'='unknown' THEN 'unknown' ELSE 'self_reported' END,item->>'preferred_channel',item->>'language')
  ON CONFLICT(phone) DO NOTHING RETURNING * INTO d;
  IF d.id IS NULL THEN SELECT * INTO d FROM public.donors WHERE phone=donor_phone FOR UPDATE; END IF;
  IF d.status='withdrawn' THEN RAISE EXCEPTION 'Donor has withdrawn. Review the pending registration'; END IF;
  INSERT INTO public.pledges(woman_id,donor_id,backup) VALUES(w.id,d.id,coalesce((item->>'backup')::boolean,false)) ON CONFLICT(woman_id,donor_id) DO NOTHING RETURNING id INTO new_pledge;
  IF new_pledge IS NOT NULL THEN added=true; PERFORM public.bf_send(d.phone,replace(replace(public.bf_template('pledge',d.language),'{name}',w.first_name),'{facility}',facility_name)); END IF;
 END LOOP;
 IF created OR added THEN INSERT INTO public.audit_log(user_id,action,table_name,record_id) VALUES(auth.uid(),'sync_registration','women',w.id); END IF;
 RETURN jsonb_build_object('id',w.id,'clinic_code',w.clinic_code,'duplicate',NOT created);
END$$;
REVOKE ALL ON FUNCTION public.bf_register_queued(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bf_register_queued(jsonb) TO authenticated;