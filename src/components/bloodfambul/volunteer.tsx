import { useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Send, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { registerVolunteer, listVolunteers, volunteerInputSchema } from '@/lib/bloodfambul.functions';
import { PageTitle, Chip } from './shared';
import { GroupFields } from './registration';
const blank=(sex:'male'|'female')=>({full_name:'',sex,age:'',phone:'',blood_group:'unknown',rh:'unknown',preferred_channel:'sms',language:'en',consent:false});
export function VolunteerRegistration({sex}:{sex:'male'|'female'}){
 const save=useServerFn(registerVolunteer),list=useServerFn(listVolunteers),client=useQueryClient();
 const [form,setForm]=useState(blank(sex)),[busy,setBusy]=useState(false);
 const volunteers=useQuery({queryKey:['volunteers'],queryFn:()=>list()});
 function up(k:keyof typeof form,v:string|boolean){setForm(f=>({...f,[k]:v}));}
 async function submit(e:FormEvent){e.preventDefault();if(!navigator.onLine){toast.error('Reconnect to register a donor.');return;}setBusy(true);try{await save({data:volunteerInputSchema.parse({...form,age:Number(form.age)})});toast.success('Donor registered. Welcome message sent.');setForm(blank(form.sex as 'male'|'female'));await client.invalidateQueries({queryKey:['volunteers']});}catch(err){toast.error(err instanceof Error?err.message:'Could not register donor');}finally{setBusy(false);}}
 return <><PageTitle title={form.sex==='male'?'Register a man as donor':'Register a woman as donor'} subtitle="A volunteer blood donor, aged 18–65."/>
 <form onSubmit={submit} className="max-w-4xl"><section className="form-section"><div className="form-grid">
 <label>Full name<input required value={form.full_name} onChange={e=>up('full_name',e.target.value)} placeholder="Donor’s full name"/></label>
 <label>Sex<select value={form.sex} onChange={e=>up('sex',e.target.value)}><option value="male">Man</option><option value="female">Woman</option></select></label>
 <label>Age<input type="number" required min={18} max={65} value={form.age} onChange={e=>up('age',e.target.value)} placeholder="18–65"/></label>
 <label>Phone number<input type="tel" required pattern="\+[1-9][0-9]{7,14}" value={form.phone} onChange={e=>up('phone',e.target.value)} placeholder="+23299000035"/></label>
 <GroupFields group={form.blood_group} rh={form.rh} onGroup={v=>up('blood_group',v)} onRh={v=>up('rh',v)}/>
 <label>Preferred contact<select value={form.preferred_channel} onChange={e=>up('preferred_channel',e.target.value)}><option value="sms">SMS</option><option value="voice">Voice call</option></select></label>
 <label>Message language<select value={form.language} onChange={e=>up('language',e.target.value)}><option value="en">English</option><option value="kri">Krio</option></select></label>
 </div></section>
 <div className="safety-note mt-0 mb-6"><label className="flex items-start gap-3 text-sm"><input type="checkbox" required checked={form.consent} onChange={e=>up('consent',e.target.checked)}/><span>I agree to BloodFambul keeping my name and phone number, and texting me when a mother needs blood. I am not paid. The blood bank will test my blood. I can stop at any time.</span></label></div>
 <Button type="submit" disabled={busy}><Send/>{busy?'Saving…':'Register donor'}</Button></form>
 <section className="form-section mt-10"><h2>Volunteer donors</h2>{volunteers.data?.length?<div className="space-y-3">{volunteers.data.map(v=><div key={v.id} className="donor-row"><div><div className="font-semibold">{v.full_name}</div><div className="flex flex-wrap gap-2 mt-2"><Chip tone="teal">{v.sex==='male'?'Man':'Woman'}{v.age?` · ${v.age}`:''}</Chip><Chip tone="teal">{v.blood_group==='unknown'?'Group unknown':`${v.blood_group}${v.rh==='pos'?'+':v.rh==='neg'?'−':''}`}</Chip><Chip tone="teal">{v.language==='kri'?'Krio':'English'}</Chip></div></div><Button asChild variant="outline"><a href={`tel:${v.phone}`}><Phone/>Call</a></Button></div>)}</div>:<p className="text-sm text-muted-foreground">{volunteers.isPending?'Loading…':'No volunteer donors yet.'}</p>}</section></>;
}
