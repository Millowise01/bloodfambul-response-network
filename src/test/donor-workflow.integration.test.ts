import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { describe, it, expect } from 'vitest';
import type { Database, Json } from '@/integrations/supabase/types';
const url=process.env['SUPABASE_URL'],key=process.env['SUPABASE_PUBLISHABLE_KEY'],secret=process.env['SUPABASE_SERVICE_ROLE_KEY'],demoPassword=process.env['DEMO_PASSWORD'];
function client(k:string){if(!url)throw new Error('Missing test backend');return createClient<Database>(url,k,{auth:{persistSession:false,autoRefreshToken:false,storageKey:`test-${crypto.randomUUID()}`},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(k.startsWith('sb_')&&headers.get('Authorization')===`Bearer ${k}`)headers.delete('Authorization');headers.set('apikey',k);return fetch(input,{...init,headers});}}});}
async function login(email:string){if(!key)throw new Error('Missing test key');const c=client(key);const {error}=await c.auth.signInWithPassword({email,password:demoPassword??''});if(error)throw error;return c;}
async function action(c:SupabaseClient<Database>,kind:string,payload:Record<string,Json>){const {data,error}=await c.rpc('bf_action',{kind,payload});if(error)throw error;return data as {id:string};}
describe.skipIf(!url||!key||!secret||!demoPassword)('Cloud donor workflow regression',()=>{
 it('protects roles, ranks A-negative donors, respects three-donor target and sends stand-down exactly once',async()=>{
  if(!secret)throw new Error('Missing test credential');
  const anc=await login('anc@demo.bf'),ward=await login('ward@demo.bf'),bank=await login('bank@demo.bf'),admin=await login('admin@demo.bf'),service=client(secret);
  const suffix=String(Date.now()).slice(-7);const phones=[0,1,2,3].map(n=>`+23298${suffix}${n}`);
  let wid:string|undefined,rid:string|undefined;
  try{
   const result=await action(anc,'register',{first_name:'Regression fictional woman',age:27,phone:'',blood_group:'A',rh:'neg',expected_delivery_date:'2026-12-15',anc_facility_id:'00000000-0000-4000-8000-000000000002',delivery_facility_id:'00000000-0000-4000-8000-000000000001',consent_given:true,donors:phones.map((phone,n)=>({phone,full_name:`Regression donor ${n}`,relationship:'Brother',blood_group:n===0?'A':n===1?'O':'unknown',rh:n<2?'neg':'unknown',preferred_channel:'sms',language:'en',backup:n===3}))});
   wid=result.id;
   for(const phone of phones){await action(admin,'inbound',{phone,text:'YES'});await action(admin,'inbound',{phone,text:'1'});}
   const pledges=await service.from('pledges').select('*').eq('woman_id',wid);expect(pledges.data?.map(p=>p.pledge_status)).toEqual(['confirmed','confirmed','confirmed','confirmed']);expect(pledges.data?.every(p=>p.eligibility_ok===true)).toBe(true);
   const forbidden=await anc.rpc('bf_action',{kind:'emergency',payload:{id:wid,units:2,critical:false,drill:true}});expect(forbidden.error).not.toBeNull();
   rid=(await action(ward,'emergency',{id:wid,units:2,critical:false,drill:true})).id;
   const step1=await service.from('alerts').select('*').eq('request_id',rid);expect(step1.data).toHaveLength(2);expect(step1.data?.every(a=>a.step===1&&a.channel==='sms')).toBe(true);
   const duplicate=await service.rpc('bf_escalate',{rid,force_next:false});expect(duplicate.error).toBeNull();expect((await service.from('alerts').select('*').eq('request_id',rid)).data).toHaveLength(2);
   await action(admin,'inbound',{phone:phones[0]??'',text:'1'});await action(admin,'inbound',{phone:phones[1]??'',text:'2'});
   await action(ward,'escalate',{id:rid});expect((await service.from('emergency_requests').select('current_step').eq('id',rid).single()).data?.current_step).toBe(2);
   expect((await service.from('alerts').select('*').eq('request_id',rid)).data).toHaveLength(2); // replied donors must not receive a voice follow-up
   await action(ward,'escalate',{id:rid});expect((await service.from('alerts').select('*').eq('request_id',rid)).data).toHaveLength(6);
   await action(admin,'inbound',{phone:phones[2]??'',text:'1'});
   const status=await service.from('emergency_requests').select('status').eq('id',rid).single();expect(status.data?.status).toBe('open'); // two coming is not enough for two units + one spare
   expect((await service.from('message_log').select('*').eq('related_request_id',rid).like('body','%Enough donors%')).data).toHaveLength(0);
   const incoming=await bank.rpc('bf_data');expect(incoming.error).toBeNull();const bankData=incoming.data as unknown as {women:unknown[];donors:unknown[];incoming:{id:string;request_id:string}[]};expect(bankData.women).toEqual([]);expect(bankData.donors).toEqual([]);
   const arrival=bankData.incoming.find(p=>p.request_id===rid);if(!arrival)throw new Error('Missing incoming donor');
   await action(bank,'arrived',{id:arrival.id,request_id:rid});await action(bank,'tested',{id:arrival.id,request_id:rid,blood_group:'A',rh:'neg'});
   expect((await service.from('audit_log').select('*').eq('record_id',arrival.id)).data?.map(a=>a.action)).toEqual(['arrived','tested']);
   await action(admin,'inbound',{phone:phones[1]??'',text:'1'});
   expect((await service.from('emergency_requests').select('status').eq('id',rid).single()).data?.status).toBe('fulfilled');
   const stand=await service.from('message_log').select('*').eq('related_request_id',rid).like('body','%Enough donors%');expect(stand.data).toHaveLength(1);expect(stand.data?.[0]?.phone).toBe(phones[3]);
   await service.rpc('bf_escalate',{rid,force_next:false});expect((await service.from('message_log').select('*').eq('related_request_id',rid).like('body','%Enough donors%')).data).toHaveLength(1);
   const hidden=await bank.from('donors').select('*').in('phone',phones);expect(hidden.data).toEqual([]);
   if(key){const anon=client(key);expect((await anon.rpc('bf_tick')).error).not.toBeNull();}
  }finally{
   if(rid){await service.from('message_log').delete().eq('related_request_id',rid);await service.from('replies').delete().eq('request_id',rid);await service.from('alerts').delete().eq('request_id',rid);await service.from('audit_log').delete().eq('record_id',rid);await service.from('emergency_requests').delete().eq('id',rid);}
   if(wid){await service.from('pledges').delete().eq('woman_id',wid);await service.from('audit_log').delete().eq('record_id',wid);await service.from('women').delete().eq('id',wid);}
   await service.from('message_log').delete().in('phone',phones);await service.from('donors').delete().in('phone',phones);
  }
 },60000);
});
