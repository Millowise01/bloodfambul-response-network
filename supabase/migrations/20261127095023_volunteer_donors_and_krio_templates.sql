ALTER TABLE public.donors ADD COLUMN donor_type text NOT NULL DEFAULT 'family' CHECK (donor_type IN ('family','volunteer')), ADD COLUMN sex text CHECK (sex IN ('male','female')), ADD COLUMN age integer CHECK (age BETWEEN 18 AND 65);
DROP POLICY donors_read ON public.donors;
CREATE POLICY donors_read ON public.donors FOR SELECT TO authenticated USING (has_role(auth.uid(),'admin'::app_role) OR (donor_type='volunteer' AND EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=auth.uid() AND r.role<>'blood_bank')) OR EXISTS (SELECT 1 FROM pledges WHERE pledges.donor_id=donors.id AND can_woman(pledges.woman_id)));
CREATE OR REPLACE FUNCTION public.bf_template(kind text,lang text default 'en') RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT coalesce((SELECT templates->>(kind||'_'||lang) FROM public.settings WHERE id=1),CASE kind
 WHEN 'pledge' THEN CASE WHEN lang='kri' THEN 'BloodFambul: {name} de aks yu fɔ gi am blɔd if i nid am we i de bɔn na {facility}. Ansa YES if yu gri, ɔ NO. Send STOP ɛnitɛm.' ELSE 'BloodFambul: {name} asks you to be her blood donor if she needs blood at birth at {facility}. Reply YES to agree or NO. Reply STOP anytime.' END
 WHEN 'emergency' THEN CASE WHEN lang='kri' THEN 'URGENT BloodFambul: {name} nid blɔd naw na {facility} blɔd bank. Ansa 1 if yu go kam insay 1 awa, 2 if yu nɔ go ebul.' ELSE 'URGENT BloodFambul: {name} needs blood donors now at {facility} blood bank. Reply 1 if you can come within 1 hour, 2 if you cannot.' END
 WHEN 'eligibility' THEN CASE WHEN lang='kri' THEN 'Tenki! Yu de 18–65, ova 50kg, wel tiday, en yu nɔ gi blɔd insay 3 mɔnt? Ansa 1 if ɔl na YES, 2 if NO.' ELSE 'Thank you! Quick check: are you 18–65, over 50kg, well today, and not given blood in the last 3 months? Reply 1 = yes to all, 2 = no.' END
 WHEN 'coming' THEN CASE WHEN lang='kri' THEN 'Tenki. Go na {facility} blɔd bank en se yu na BloodFambul donor fɔ {name}. Bring ID if yu gɛt am.' ELSE 'Thank you. Go to the blood bank at {facility} and say you are a BloodFambul donor for {name}. Bring ID if you have one.' END
 WHEN 'standdown' THEN CASE WHEN lang='kri' THEN 'Tenki. Inɔf donor de kam fɔ {name}. Wi nɔ nid yu dis tɛm. BloodFambul.' ELSE 'Thank you. Enough donors are coming for {name}. You are not needed this time. BloodFambul.' END
 WHEN 'volunteer' THEN CASE WHEN lang='kri' THEN 'BloodFambul: Tenki fɔ jɔyn as blɔd donor. Wi go tɛks yu if mama nid blɔd. Donor nɔ de gɛt pe. Send STOP ɛnitɛm.' ELSE 'BloodFambul: Thank you for joining as a blood donor. We may text you if a mother needs blood. Donors are not paid. Reply STOP anytime.' END
 END) $$;
CREATE FUNCTION public.bf_register_volunteer(payload jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE role_name text; d public.donors; ph text;
BEGIN
 SELECT role::text INTO role_name FROM public.user_roles WHERE user_id=auth.uid();
 IF role_name IS NULL OR role_name NOT IN ('anc_midwife','ward_midwife','admin') THEN RAISE EXCEPTION 'Not permitted'; END IF;
 IF coalesce((payload->>'consent')::boolean,false) IS NOT TRUE THEN RAISE EXCEPTION 'Donor consent is required'; END IF;
 IF (payload->>'age')::int NOT BETWEEN 18 AND 65 THEN RAISE EXCEPTION 'Donors must be 18 to 65 years old'; END IF;
 ph=regexp_replace(trim(payload->>'phone'),'[\s()-]','','g');
 INSERT INTO public.donors(full_name,phone,relationship,blood_group,rh,group_source,preferred_channel,language,donor_type,sex,age)
 VALUES(trim(payload->>'full_name'),ph,'Volunteer',payload->>'blood_group',payload->>'rh',CASE WHEN payload->>'blood_group'='unknown' THEN 'unknown' ELSE 'self_reported' END,payload->>'preferred_channel',payload->>'language','volunteer',payload->>'sex',(payload->>'age')::int)
 ON CONFLICT(phone) DO NOTHING RETURNING * INTO d;
 IF d.id IS NULL THEN RAISE EXCEPTION 'This phone number is already registered as a donor'; END IF;
 PERFORM public.bf_send(d.phone,public.bf_template('volunteer',d.language),NULL);
 INSERT INTO public.audit_log(user_id,action,table_name,record_id) VALUES(auth.uid(),'register_volunteer','donors',d.id);
 RETURN jsonb_build_object('id',d.id);
END $$;
REVOKE EXECUTE ON FUNCTION public.bf_register_volunteer(jsonb) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.bf_register_volunteer(jsonb) TO authenticated;