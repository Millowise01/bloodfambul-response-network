import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Home, Users, Activity, BarChart3, Smartphone, Settings, Building2, ShieldCheck, Menu, LogOut, ChevronRight, FlaskConical, HeartHandshake, Plus, UserRound, Sparkles, CloudUpload, Info } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { readData, act } from '@/lib/bloodfambul.functions';
import { roleNames, safety, type Payload, type Role } from '@/lib/bloodfambul.types';
import { planStatus } from '@/lib/compatibility';
import { Button } from '@/components/ui/button';
import { BrandLogo } from './brand-logo';
import { useComingAlerts } from '@/hooks/use-coming-alerts';
import { WorkspaceSkeleton } from './workspace-skeleton';
import { OfflineWorkspace, OfflineConnectionBanner } from './offline-workspace';
import { useOnline } from '@/hooks/use-online';
import { localWorkspace, saveSnapshot, pendingRegistrations, mergePending, clearOfflineAccount } from '@/lib/offline-store';

export function useData() {
 const read=useServerFn(readData),online=useOnline();
 return useQuery({queryKey:['bloodfambul'],queryFn:async()=>{
  const {data:{session}}=await supabase.auth.getSession();
  if(!session)throw new Error('Sign in to open your saved workspace.');
  if(!navigator.onLine){const cached=await localWorkspace(session.user.id);if(cached)return cached;throw new Error('Open this workspace online once before using it offline.');}
  try{const fresh=await read();const current=await supabase.auth.getSession();if(current.data.session?.user.id!==session.user.id||fresh.profile.id!==session.user.id)throw new Error('The signed-in account changed.');try{await saveSnapshot(fresh);}catch{toast.warning('Phone storage is unavailable. Offline records cannot be saved.');}return mergePending(fresh,await pendingRegistrations(session.user.id));}
  catch(error){if(!navigator.onLine||error instanceof TypeError){const cached=await localWorkspace(session.user.id);if(cached)return cached;}throw error;}
 },networkMode:'always',retry:false,staleTime:5000,refetchInterval:online?10000:false});
}
export function useAction(){
 const action=useServerFn(act),client=useQueryClient();const [busy,setBusy]=useState(false);
 async function run(kind:string,payload:Payload,success?:string){
  if(!navigator.onLine){toast.error('Reconnect to save changes or send alerts. You can still call donors.');return null;}
  setBusy(true);try{const result=await action({data:{kind,payload}});await client.invalidateQueries({queryKey:['bloodfambul']});if(success)toast.success(success);return result;}catch(error){toast.error(error instanceof Error?error.message:'Please try again');return null;}finally{setBusy(false);}
 }
 return {run,busy};
}
export function useRequestRealtime(id:string){
 const client=useQueryClient(),online=useOnline();
 useEffect(()=>{
  if(!online)return;
  let timeout:ReturnType<typeof setTimeout>|undefined;
  const refresh=()=>{if(timeout)clearTimeout(timeout);timeout=setTimeout(()=>void client.invalidateQueries({queryKey:['bloodfambul']}),250);};
  const channel=supabase.channel(`request-${id}-${Math.random().toString(36).slice(2)}`)
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'replies',filter:`request_id=eq.${id}`},refresh)
   .on('postgres_changes',{event:'UPDATE',schema:'public',table:'replies',filter:`request_id=eq.${id}`},refresh)
   .on('postgres_changes',{event:'UPDATE',schema:'public',table:'emergency_requests',filter:`id=eq.${id}`},refresh).subscribe();
  return()=>{if(timeout)clearTimeout(timeout);void supabase.removeChannel(channel);};
 },[id,client,online]);
}
export function Brand(){return <Link to="/home" aria-label="BloodFambul home"><BrandLogo/></Link>;}
export function DemoRibbon(){return <div className="demo-ribbon"><FlaskConical size={12}/><span>DEMO DATA</span><span className="opacity-50">|</span><span>Fictional records · Research prototype · Sierra Leone</span></div>;}
export function SafetyFooter(){return <footer className="app-footer"><ShieldCheck size={15}/><div>{safety}<div className="mt-1">Research prototype. Donors are never paid.</div></div><span className="ml-auto whitespace-nowrap desktop-only">BloodFambul · 2026</span></footer>;}
const navItems=[
 {to:'/home',label:'Overview',icon:Home,roles:['anc_midwife','ward_midwife','blood_bank','admin']},
 {to:'/women',label:'Women & donor plans',icon:Users,roles:['anc_midwife','ward_midwife','admin']},
 {to:'/emergencies',label:'Emergency requests',icon:Activity,roles:['ward_midwife','blood_bank','admin']},
 {to:'/blood-bank',label:'Blood bank',icon:HeartHandshake,roles:['blood_bank','admin']},
 {to:'/dashboard',label:'Dashboard',icon:BarChart3,roles:['admin']},
 {to:'/simulator',label:'Phone simulator',icon:Smartphone,roles:['admin']},
 {to:'/facilities',label:'Facilities',icon:Building2,roles:['admin']},
 {to:'/users',label:'Staff & access',icon:Users,roles:['admin']},
 {to:'/settings',label:'Settings',icon:Settings,roles:['admin']},
 {to:'/register',label:'Register someone',icon:Plus,roles:['anc_midwife','ward_midwife','admin']},
 {to:'/giving-blood',label:'Giving blood (EN/Krio)',icon:Info,roles:['anc_midwife','ward_midwife','blood_bank','admin']},
 {to:'/pending',label:'Pending registrations',icon:CloudUpload,roles:['anc_midwife','ward_midwife','admin']},
 {to:'/donor-guide',label:'AI donor calling guide',icon:Sparkles,roles:['anc_midwife','ward_midwife','admin']},
 {to:'/profile',label:'My profile',icon:UserRound,roles:['anc_midwife','ward_midwife','blood_bank','admin']},
] as const;
export function useLogout(){
 const navigate=useNavigate(),client=useQueryClient();
 return async()=>{const {data:{session}}=await supabase.auth.getSession();if(session){const pending=await pendingRegistrations(session.user.id);if(pending.length&&!window.confirm('Signing out deletes unsynced registrations on this phone. Sign out anyway?'))return;await clearOfflineAccount(session.user.id);}await client.cancelQueries();client.clear();localStorage.removeItem('bloodfambul-registration-draft');await supabase.auth.signOut({scope:'local'});await navigate({to:'/auth',replace:true});};
}
const phoneNav=[{to:'/home',label:'Home',icon:Home},{to:'/women',label:'Women',icon:Users},{to:'/emergencies',label:'Emergencies',icon:Activity},{to:'/profile',label:'Profile',icon:UserRound}] as const;
export function Shell({children,allowed}:{children:ReactNode;allowed?:Role[]}){
 const {data,error,isPending}=useData();const [open,setOpen]=useState(false);const logout=useLogout();const path=useRouterState({select:s=>s.location.pathname});
 useComingAlerts(data);
 if(isPending)return <WorkspaceSkeleton/>;
 if(error||!data)return <div className="min-h-screen flex flex-col justify-center items-center gap-5 p-8"><h1 className="font-heading text-2xl">Your workspace couldn’t open</h1><p>{error?.message}</p><Button onClick={logout}>Back to sign in</Button></div>;
 const profile=data.profile;const facility=data.facilities.find(f=>f.id===profile.facility_id);const midwife=['anc_midwife','ward_midwife'].includes(profile.role);const ward=profile.role==='ward_midwife';
 return <OfflineWorkspace data={data}><header className="app-header"><div className="flex items-center gap-3"><Button variant="ghost" size="icon" className="min-[801px]:hidden text-teal-foreground" onClick={()=>setOpen(!open)} aria-label={open?'Close menu':'Open menu'}><Menu/></Button><Brand/></div><div className="flex items-center gap-4"><div className="text-right desktop-only"><div className="text-xs font-semibold">{facility?.name??'All facilities'}</div><div className="text-[10px] opacity-70 mt-1">{roleNames[profile.role]}</div></div><div className="initial-avatar bg-blush text-primary">{profile.full_name.split(' ').map(s=>s[0]).slice(0,2).join('')}</div></div></header>
 {data.settings.demo_mode&&<DemoRibbon/>}<OfflineConnectionBanner/>
 <div className={`app-layout ${midwife?'midwife-layout':''}`}><aside className={`sidebar ${open?'':'closed'}`}><div className="sidebar-section">Care workspace</div>{navItems.filter(item=>item.roles.some(r=>r===profile.role)&&(item.to!='/simulator'||data.settings.sms_provider==='simulator')).map(item=><Link key={item.to} to={item.to} className={`nav-link ${path===item.to||path.startsWith(`${item.to}/`)?'active':''}`} onClick={()=>setOpen(false)}><item.icon size={18}/>{item.label}</Link>)}<div className="sidebar-note"><div className="flex gap-2 items-center text-teal mb-3"><ShieldCheck size={18}/><span className="font-semibold">Family. Care. Readiness.</span></div><p>Supporting safer births<br/>in Sierra Leone.</p></div><Button variant="ghost" className="justify-start text-muted-foreground text-xs" onClick={logout}><LogOut/>Sign out</Button></aside>
 <main className="main-content">{allowed&&!allowed.includes(profile.role)?<div className="empty-state"><ShieldCheck className="mx-auto mb-4"/><h1 className="text-xl mb-2">This page is for authorised staff</h1><Link to="/home" className="text-teal underline">Return to overview</Link></div>:children}<SafetyFooter/></main></div>
 {midwife&&<nav className="bottom-navigation" aria-label="Ward navigation">{phoneNav.map(item=>{const active=path===item.to||path.startsWith(`${item.to}/`)||item.to==='/women'&&path==='/register';return <Button key={item.to} variant="ghost" className={`bottom-nav-item ${active?'active':''}`} asChild><Link to={item.to} aria-current={active?'page':undefined} onClick={()=>setOpen(false)}><item.icon size={23}/><span>{item.label}</span>{item.to==='/emergencies'&&!ward&&<span className="sr-only">Ward staff only</span>}</Link></Button>;})}</nav>}
 </OfflineWorkspace>;
}
export function PageTitle({title,subtitle,children}:{title:string;subtitle:string;children?:ReactNode}){return <div className="page-heading"><div><div className="eyebrow mb-2">BloodFambul / Care workspace</div><h1>{title}</h1><p>{subtitle}</p></div>{children}</div>;}
export function PlanChip({count}:{count:number}){return <span className={`chip ${count>=3?'success':count>0?'warning':'danger'}`}><span className="h-1.5 w-1.5 rounded-full bg-current"/>{planStatus(count)}</span>;}
export function Chip({children,tone='neutral'}:{children:ReactNode;tone?:'success'|'warning'|'danger'|'neutral'|'teal'}){return <span className={`chip ${tone}`}>{children}</span>;}
export function Stat({label,value,detail,icon:Icon,tone='teal'}:{label:string;value:ReactNode;detail:string;icon:typeof Users;tone?:'teal'|'primary'|'success'|'warning'}){return <div className="stat-card"><div className="stat-label">{label}<Icon size={17} className={tone==='primary'?'text-primary':tone==='success'?'text-success':tone==='warning'?'text-warning':'text-teal'}/></div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div>;}
export function RegistrationButton(){return <Button asChild><Link to="/register"><Plus/>Register someone</Link></Button>;}
export function groupLabel(group:string,rh:string){return group==='unknown'?'Unknown':`${group}${rh==='pos'?'+':rh==='neg'?'−':' ?'}`;}
export function dateLabel(date:string){return new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
export function OpenLink({id}:{id:string}){return <Button variant="ghost" size="icon" asChild><Link to="/women/$id" params={{id}} aria-label="Open woman’s record"><ChevronRight size={17}/></Link></Button>;}
export function Modal({title,children,onClose}:{title:string;children:ReactNode;onClose:()=>void}){
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose();};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key);},[onClose]);
 return <div className="modal-backdrop" onClick={e=>{if(e.target===e.currentTarget)onClose();}}><section role="dialog" aria-modal="true" aria-label={title} className="modal-panel"><div className="flex justify-between items-center gap-4 mb-5"><h2 className="text-xl font-semibold">{title}</h2><Button variant="ghost" onClick={onClose}>Close</Button></div>{children}</section></div>;
}