import { useNavigate } from '@tanstack/react-router';
import { PageTitle, useData } from './shared';
import { Registration } from './registration';
import { VolunteerRegistration } from './volunteer';
import { ChildRegistration } from './child';
export type RegisterType='pregnant'|'woman'|'man'|'child';
const labels:Record<RegisterType,string>={woman:'Woman (donor)',man:'Man (donor)',pregnant:'Pregnant woman',child:'Child'};
export function RegisterChoice({type}:{type?:RegisterType|undefined}){
 const {data}=useData();const navigate=useNavigate();
 if(!data)return null;
 const options=(Object.keys(labels) as RegisterType[]).filter(t=>t!=='pregnant'||data.profile.role!=='ward_midwife');
 return <><PageTitle title="Register someone" subtitle="Choose who you are registering, then fill in their details."/>
 <label className="max-w-md block mb-8 text-base font-semibold">Who are you registering?<select aria-label="Who are you registering?" className="mt-2 text-base" value={type??''} onChange={e=>void navigate({to:'/register',search:{type:e.target.value as RegisterType}})}><option value="" disabled>Choose…</option>{options.map(t=><option key={t} value={t}>{labels[t]}</option>)}</select></label>
 {type==='pregnant'&&options.includes('pregnant')&&<Registration/>}
 {(type==='woman'||type==='man')&&<VolunteerRegistration key={type} sex={type==='man'?'male':'female'}/>}
 {type==='child'&&<ChildRegistration/>}
 </>;
}
