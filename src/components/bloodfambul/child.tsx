import { useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Save, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { registerChild, listChildren, childInputSchema } from '@/lib/bloodfambul.functions';
import { useData, Chip } from './shared';
import { GroupFields } from './registration';
const blank=(facility:string)=>({full_name:'',age:'',sex:'female',blood_group:'unknown',rh:'unknown',guardian_name:'',guardian_phone:'',facility_id:facility,notes:'',consent:false});
export function ChildRegistration(){
 const {data}=useData();const save=useServerFn(registerChild),list=useServerFn(listChildren),client=useQueryClient();
 const home=data?.profile.facility_id??data?.facilities[0]?.id??'';
 const [form,setForm]=useState(blank(home)),[busy,setBusy]=useState(false);
 const children=useQuery({queryKey:['children'],queryFn:()=>list()});
 if(!data)return null;
 function up(k:keyof typeof form,v:string|boolean){setForm(f=>({...f,[k]:v}));}
 async function submit(e:FormEvent){e.preventDefault();if(!navigator.onLine){toast.error('Reconnect to register a child.');return;}setBusy(true);try{await save({data:childInputSchema.parse({...form,age:Number(form.age),facility_id:form.facility_id||home})});toast.success('Child registered.');setForm(blank(home));await client.invalidateQueries({queryKey:['children']});}catch(err){toast.error(err instanceof Error?err.message:'Could not register child');}finally{setBusy(false);}}
 return <><div className="safety-note mt-0 mb-6 text-sm">Children cannot give blood. This record helps staff know the child and reach the parent or guardian.</div>
 <form onSubmit={submit} className="max-w-4xl"><section className="form-section"><h2>Child’s details</h2><div className="form-grid">
 <label>Full name<input required value={form.full_name} onChange={e=>up('full_name',e.target.value)} placeholder="Child’s full name"/></label>
 <label>Age (years)<input type="number" required min={0} max={17} value={form.age} onChange={e=>up('age',e.target.value)} placeholder="0–17"/></label>
 <label>Sex<select value={form.sex} onChange={e=>up('sex',e.target.value)}><option value="female">Girl</option><option value="male">Boy</option></select></label>
 <GroupFields group={form.blood_group} rh={form.rh} onGroup={v=>up('blood_group',v)} onRh={v=>up('rh',v)}/>
 <label>Facility<select value={form.facility_id||home} onChange={e=>up('facility_id',e.target.value)}>{data.facilities.filter(f=>data.profile.role==='admin'||f.id===data.profile.facility_id).map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
 </div></section>
 <section className="form-section"><h2>Parent or guardian</h2><div className="form-grid">
 <label>Guardian’s name<input required value={form.guardian_name} onChange={e=>up('guardian_name',e.target.value)}/></label>
 <label>Guardian’s phone<input type="tel" required pattern="\+[1-9][0-9]{7,14}" value={form.guardian_phone} onChange={e=>up('guardian_phone',e.target.value)} placeholder="+23299000035"/></label>
 <label className="sm:col-span-2">Notes (optional)<textarea rows={2} maxLength={500} value={form.notes} onChange={e=>up('notes',e.target.value)}/></label>
 </div></section>
 <div className="safety-note mt-0 mb-6"><label className="flex items-start gap-3 text-sm"><input type="checkbox" required checked={form.consent} onChange={e=>up('consent',e.target.checked)}/><span>I am the parent or guardian. I agree to BloodFambul keeping these details.</span></label></div>
 <Button type="submit" disabled={busy}><Save/>{busy?'Saving…':'Register child'}</Button></form>
 <section className="form-section mt-10"><h2>Registered children</h2>{children.data?.length?<div className="space-y-3">{children.data.map(c=><div key={c.id} className="donor-row"><div><div className="font-semibold">{c.full_name}</div><div className="flex flex-wrap gap-2 mt-2"><Chip tone="teal">{c.sex==='male'?'Boy':'Girl'} · {c.age}</Chip><Chip tone="teal">{c.blood_group==='unknown'?'Group unknown':`${c.blood_group}${c.rh==='pos'?'+':c.rh==='neg'?'−':''}`}</Chip><Chip tone="teal">Guardian: {c.guardian_name}</Chip></div></div><Button asChild variant="outline"><a href={`tel:${c.guardian_phone}`}><Phone/>Call guardian</a></Button></div>)}</div>:<p className="text-sm text-muted-foreground">{children.isPending?'Loading…':'No children registered yet.'}</p>}</section></>;
}
