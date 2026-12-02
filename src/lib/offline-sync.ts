import { pendingRegistrations, markRegistrationReview, removeRegistration, type PendingRegistration } from './offline-store';
export type SyncResult={id:string;clinic_code:string;duplicate:boolean};
export async function syncRegistrations(ownerId:string,send:(row:PendingRegistration)=>Promise<SyncResult>,isOnline:()=>boolean=()=>navigator.onLine){
 const synced:{localId:string;id:string}[]=[];
 for(const row of await pendingRegistrations(ownerId)){
  if(!isOnline())break;
  if(row.status==='review')continue;
  try {const result=await send(row);await removeRegistration(row.id,ownerId);synced.push({localId:row.id,id:result.id});}
  catch(error){
   if(!isOnline()||error instanceof TypeError)break;
   await markRegistrationReview(row,error instanceof Error?error.message:'Registration needs review.');
  }
 }
 return synced;
}