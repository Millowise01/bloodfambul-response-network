import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { WifiOff, CloudUpload, CheckCircle2, RefreshCw, Trash2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import type { AppData } from '@/lib/bloodfambul.types';
import { readData, registerQueued } from '@/lib/bloodfambul.functions';
import { syncRegistrations } from '@/lib/offline-sync';
import { enqueueRegistration, pendingRegistrations, readSnapshot, saveSnapshot, retryRegistration, removeRegistration, type PendingRegistration } from '@/lib/offline-store';
import { useOnline } from '@/hooks/use-online';
import { Button } from '@/components/ui/button';
import type { RegistrationInput } from '@/lib/registration-input';
import { supabase } from '@/integrations/supabase/client';

type OfflineContextValue={online:boolean;syncing:boolean;pending:PendingRegistration[];savedAt:string|null;queue:(input:RegistrationInput)=>Promise<PendingRegistration>;sync:()=>Promise<void>};
const OfflineContext=createContext<OfflineContextValue|null>(null);
export function useOfflineWorkspace(){const context=useContext(OfflineContext);if(!context)throw new Error('Offline workspace is not open');return context;}
export function OfflineWorkspace({data,children}:{data:AppData;children:ReactNode}){
 const online=useOnline(),register=useServerFn(registerQueued),read=useServerFn(readData),client=useQueryClient();
 const [pending,setPending]=useState<PendingRegistration[]>([]),[syncing,setSyncing]=useState(false),[savedAt,setSavedAt]=useState<string|null>(null);
 const running=useRef<Promise<void>|null>(null),ownerId=data.profile.id,navigate=useNavigate(),path=useRouterState({select:s=>s.location.pathname});
 const pathRef=useRef(path);pathRef.current=path;
 async function refreshLocal(){setPending(await pendingRegistrations(ownerId));setSavedAt((await readSnapshot(ownerId))?.savedAt??null);}
 async function sync(){
  if(!navigator.onLine)return;
  if(running.current)return running.current;
  const work=async()=>{
   setSyncing(true);
   try{
    const send=async(row:PendingRegistration)=>{
     const before=await supabase.auth.getSession();if(before.data.session?.user.id!==ownerId)throw new TypeError('The signed-in account changed.');
     const result=await register({data:row.payload});
     // Keep the queue until the saved record can be read back and cached.
     const fresh=await read();const after=await supabase.auth.getSession();if(after.data.session?.user.id!==ownerId||fresh.profile.id!==ownerId)throw new TypeError('The signed-in account changed.');await saveSnapshot(fresh);return result;
    };
    const synced='locks' in navigator?await navigator.locks.request(`bloodfambul-sync-${ownerId}`,()=>syncRegistrations(ownerId,send)):await syncRegistrations(ownerId,send);
    if(synced.length){await client.invalidateQueries({queryKey:['bloodfambul']});toast.success(`${synced.length} ${synced.length===1?'registration synced':'registrations synced'}`);const opened=synced.find(row=>pathRef.current===`/women/${row.localId}`);if(opened)await navigate({to:'/women/$id',params:{id:opened.id},replace:true});}
    await refreshLocal();
   }catch(error){toast.error(error instanceof Error?error.message:'Pending registrations remain on this phone.');}
   finally{setSyncing(false);running.current=null;}
  };
  running.current=work();return running.current;
 }
 useEffect(()=>{
  let active=true;
  const refresh=()=>{if(active)void refreshLocal();};refresh();window.addEventListener('bloodfambul-offline-change',refresh);
  return()=>{active=false;window.removeEventListener('bloodfambul-offline-change',refresh);};
 },[ownerId]);
 useEffect(()=>{if(online){void sync();void client.invalidateQueries({queryKey:['bloodfambul']});}},[online,ownerId]);
 const value:OfflineContextValue={online,syncing,pending,savedAt,sync,queue:async(input)=>{const row=await enqueueRegistration(ownerId,input);await client.invalidateQueries({queryKey:['bloodfambul']});await refreshLocal();return row;}};
 return <OfflineContext.Provider value={value}>{children}</OfflineContext.Provider>;
}
export function OfflineConnectionBanner(){
 const {online,syncing,pending,savedAt}=useOfflineWorkspace();
 return (!online||pending.length>0)?<div className={`connection-banner ${online?'':'offline'}`} role="status"><div className="flex min-w-0 items-start gap-3">{online?<CloudUpload size={22}/>:<WifiOff size={22}/>}<div className="min-w-0"><strong>{online?(syncing?'Syncing registrations…':'Registrations waiting to sync'):'Offline — will sync'}</strong><p>{pending.length} pending {pending.length===1?'item':'items'}{!online&&savedAt?` · Last saved ${new Date(savedAt).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}`:''}</p></div></div>{pending.length>0&&<Button variant="outline" size="sm" asChild><Link to="/pending">View pending</Link></Button>}</div>:null;
}
export function PendingItems(){
 const {pending,online,syncing,sync}=useOfflineWorkspace();const client=useQueryClient();
 return <><div className="page-heading"><div><h1>Pending registrations</h1><p>{pending.length} {pending.length===1?'item':'items'} on this phone</p></div><Button variant="secondary" disabled={!online||syncing} onClick={()=>void sync()}><RefreshCw className={syncing?'animate-spin':''}/>{syncing?'Syncing…':'Sync now'}</Button></div>
  {pending.map(row=><section key={row.id} className="pending-item"><div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3"><div className="min-w-0"><h2 className="font-semibold text-lg">{row.woman.first_name}</h2><p>{row.payload.clinic_code} · {row.donors.length} donors</p></div>{row.status==='review'?<AlertTriangle className="text-warning"/>:<CloudUpload className="text-teal"/>}</div>{row.error&&<p role="alert" className="text-primary mt-3">{row.error}</p>}<div className="flex flex-wrap gap-3 mt-5"><Button variant="outline" asChild><Link to="/women/$id" params={{id:row.id}}>Open donor plan</Link></Button>{row.status==='review'&&<Button variant="outline" disabled={!online} onClick={async()=>{await retryRegistration(row.id,row.ownerId);await sync();}}><RefreshCw/>Retry</Button>}<Button variant="ghost" className="text-primary" onClick={async()=>{if(!window.confirm('Delete this unsynced registration from this phone?'))return;await removeRegistration(row.id,row.ownerId);await client.invalidateQueries({queryKey:['bloodfambul']});}}><Trash2/>Delete</Button></div></section>)}
  {!pending.length&&<div className="empty-state"><CheckCircle2 className="mx-auto text-success mb-4"/><h2>Nothing waiting to sync</h2></div>}
 </>;
}