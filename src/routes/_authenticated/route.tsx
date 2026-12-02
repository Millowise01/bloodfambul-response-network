import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { readSnapshot } from '@/lib/offline-store';
export const Route = createFileRoute('/_authenticated')({ssr:false,beforeLoad:async()=>{
 // Offline access reads only a previously cached, account-scoped workspace.
 // Every Cloud read/write still validates auth and staff privileges server-side.
 if(!navigator.onLine){const {data:{session}}=await supabase.auth.getSession();if(session&&await readSnapshot(session.user.id))return;}
 const {data,error}=await supabase.auth.getUser();
 if(error||!data.user)throw redirect({to:'/auth'});
},component:()=> <Outlet />});