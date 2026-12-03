import { createClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import type { Database } from '@/integrations/supabase/types';
import { registrationFixture } from './offline-fixture';
const url=process.env['SUPABASE_URL'],key=process.env['SUPABASE_PUBLISHABLE_KEY'],secret=process.env['SUPABASE_SERVICE_ROLE_KEY'],demoPassword=process.env['DEMO_PASSWORD'];
function client(k:string){if(!url)throw new Error('Missing test backend');return createClient<Database>(url,k,{auth:{persistSession:false,autoRefreshToken:false,storageKey:`queued-test-${crypto.randomUUID()}`},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(k.startsWith('sb_')&&h.get('Authorization')===`Bearer ${k}`)h.delete('Authorization');h.set('apikey',k);return fetch(input,{...init,headers:h});}}});}
describe.skipIf(!url||!key||!secret||!demoPassword)('Cloud offline registration sync',()=>{
 it('deduplicates clinic codes, donor phones, pledges and messages even on concurrent retries',async()=>{
  if(!key||!secret)throw new Error('Missing test backend');
  const anc=client(key),ward=client(key),service=client(secret);
  const a=await anc.auth.signInWithPassword({email:'anc@demo.bf',password:demoPassword??''}),b=await ward.auth.signInWithPassword({email:'ward@demo.bf',password:demoPassword??''});if(a.error||b.error)throw new Error('Demo sign in failed');
  const suffix=String(Date.now()).slice(-8),code=`BF-QUEUE-${suffix}`,phones=registrationFixture.donors.map((_,i)=>`+23297${suffix}${i}`);
  const payload={...registrationFixture,clinic_code:code,donors:registrationFixture.donors.map((d,i)=>({...d,phone:phones[i]??''}))};
  try{
   expect((await ward.rpc('bf_register_queued',{payload})).error).not.toBeNull();
   expect((await anc.rpc('bf_register_queued',{payload:{...payload,consent_given:false}})).error).not.toBeNull();
   const [first,second]=await Promise.all([anc.rpc('bf_register_queued',{payload}),anc.rpc('bf_register_queued',{payload})]);expect(first.error).toBeNull();expect(second.error).toBeNull();
   expect((first.data as {id:string}).id).toBe((second.data as {id:string}).id);
   const woman=await service.from('women').select('*').eq('clinic_code',code);expect(woman.data).toHaveLength(1);const id=woman.data?.[0]?.id;if(!id)throw new Error('Missing saved woman');
   expect((await service.from('donors').select('*').in('phone',phones)).data).toHaveLength(3);
   expect((await service.from('pledges').select('*').eq('woman_id',id)).data).toHaveLength(3);
   expect((await service.from('message_log').select('*').in('phone',phones)).data).toHaveLength(3);
   expect((await anc.rpc('bf_register_queued',{payload:{...payload,first_name:'A different woman'}})).error).not.toBeNull();
   const other=await anc.rpc('bf_register_queued',{payload:{...payload,clinic_code:`${code}-2`}});expect(other.error).toBeNull();
   expect((await service.from('donors').select('*').in('phone',phones)).data).toHaveLength(3);
   expect((await service.from('audit_log').select('*').eq('record_id',id).eq('action','sync_registration')).data).toHaveLength(1);
  }finally{
   const women=await service.from('women').select('id').in('clinic_code',[code,`${code}-2`]);const ids=women.data?.map(w=>w.id)??[];
   if(ids.length){await service.from('pledges').delete().in('woman_id',ids);await service.from('audit_log').delete().in('record_id',ids);await service.from('women').delete().in('id',ids);}
   await service.from('message_log').delete().in('phone',phones);await service.from('donors').delete().in('phone',phones);
  }
 },60000);
});