import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { AppData, Payload, Role } from './bloodfambul.types';
import { z } from 'zod';
import { registrationInputSchema } from './registration-input';
export const readData = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data,error}=await context.supabase.rpc('bf_data');
 if(error) throw new Error(error.message);
 return data as unknown as AppData;
});
export const act = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator((input:{kind:string;payload:Payload})=>input)
 .handler(async({data,context})=>{
  const result=await context.supabase.rpc('bf_action',{kind:data.kind,payload:data.payload});
  if(result.error) throw new Error(result.error.message);
  return result.data as {id?:string};
 });
export const registerQueued = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator((input:unknown)=>registrationInputSchema.parse(input))
 .handler(async({data,context})=>{
  const result=await context.supabase.rpc('bf_register_queued',{payload:data});
  if(result.error)throw new Error(result.error.message);
  return result.data as {id:string;clinic_code:string;duplicate:boolean};
 });
export const createStaff = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator((input:unknown)=>z.object({email:z.email(),password:z.string().min(8),full_name:z.string().min(1),role:z.enum(['anc_midwife','ward_midwife','blood_bank','admin']),facility_id:z.string().nullable()}).parse(input))
 .handler(async({data,context})=>{
  const {data:allowed,error}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(error||!allowed) throw new Error('Only an administrator can create staff accounts');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const result=await supabaseAdmin.auth.admin.createUser({email:data.email,password:data.password,email_confirm:true,user_metadata:{full_name:data.full_name}});
  if(result.error) throw new Error(result.error.message);
  const user=result.data.user;
  if(!user) throw new Error('Account not created');
  const profile=await supabaseAdmin.from('profiles').update({facility_id:data.facility_id}).eq('id',user.id);
  const role=await supabaseAdmin.from('user_roles').insert({user_id:user.id,role:data.role as Role});
  if(profile.error||role.error){ await supabaseAdmin.auth.admin.deleteUser(user.id); throw new Error('Could not assign staff access'); }
  return {id:user.id};
 });export const volunteerInputSchema = z.object({
 full_name:z.string().trim().min(1).max(100), sex:z.enum(['male','female']), age:z.number().int().min(18).max(65),
 phone:z.string().transform(s=>s.trim().replace(/[\s()-]/g,'')).pipe(z.string().regex(/^\+[1-9][0-9]{7,14}$/)),
 blood_group:z.enum(['A','B','AB','O','unknown']), rh:z.enum(['pos','neg','unknown']), preferred_channel:z.enum(['sms','voice']), language:z.enum(['en','kri']), consent:z.literal(true),
});
export const registerVolunteer = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator((input:unknown)=>volunteerInputSchema.parse(input))
 .handler(async({data,context})=>{
  const result=await context.supabase.rpc('bf_register_volunteer',{payload:data});
  if(result.error)throw new Error(result.error.message);
  return result.data as {id:string};
 });
export const listVolunteers = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data,error}=await context.supabase.from('donors').select('id,full_name,phone,sex,age,blood_group,rh,language,preferred_channel,created_at').eq('donor_type','volunteer').order('created_at',{ascending:false});
 if(error)throw new Error(error.message);
 return data;
});
export const childInputSchema = z.object({
 full_name:z.string().trim().min(1).max(100), age:z.number().int().min(0).max(17), sex:z.enum(['male','female']),
 blood_group:z.enum(['A','B','AB','O','unknown']), rh:z.enum(['pos','neg','unknown']), guardian_name:z.string().trim().min(1).max(100),
 guardian_phone:z.string().transform(s=>s.trim().replace(/[\s()-]/g,'')).pipe(z.string().regex(/^\+[1-9][0-9]{7,14}$/)),
 facility_id:z.uuid(), notes:z.string().max(500), consent:z.literal(true),
});
export const registerChild = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator((input:unknown)=>childInputSchema.parse(input))
 .handler(async({data,context})=>{
  const result=await context.supabase.rpc('bf_register_child',{payload:data});
  if(result.error)throw new Error(result.error.message);
  return result.data as {id:string};
 });
export const listChildren = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data,error}=await context.supabase.from('children').select('id,full_name,age,sex,blood_group,rh,guardian_name,guardian_phone').order('created_at',{ascending:false});
 if(error)throw new Error(error.message);
 return data;
});
