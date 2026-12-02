import { openDB, type DBSchema } from 'idb';
import type { AppData, Woman, Donor, Pledge } from './bloodfambul.types';
import { registrationInputSchema, sameRegistration, type RegistrationInput } from './registration-input';

export interface PendingRegistration {
 id: string; ownerId: string; payload: RegistrationInput; createdAt: string; status: 'pending'|'review'; error: string|null;
 woman: Woman; donors: Donor[]; pledges: Pledge[];
}
interface Snapshot { ownerId: string; savedAt: string; data: AppData }
interface OfflineDB extends DBSchema {
 snapshots: { key: string; value: Snapshot };
 registrations: { key: string; value: PendingRegistration; indexes: { ownerId: string; clinicCode: [string,string] } };
 drafts: { key: string; value: { ownerId: string; value: unknown } };
}
function database() {
 return openDB<OfflineDB>('bloodfambul-offline', 2, { upgrade(db,oldVersion,_newVersion,transaction) {
  if(oldVersion<1){
   db.createObjectStore('snapshots', { keyPath: 'ownerId' });
   const queue = db.createObjectStore('registrations', { keyPath: 'id' }); queue.createIndex('ownerId','ownerId');
   db.createObjectStore('drafts', { keyPath: 'ownerId' });
  }
  if(oldVersion<2)transaction.objectStore('registrations').createIndex('clinicCode',['ownerId','payload.clinic_code'],{unique:true});
 } });
}
export function offlineChanged() { window.dispatchEvent(new Event('bloodfambul-offline-change')); }
export async function saveSnapshot(data: AppData) {
 const db=await database();
 // Donor calling needs these records, not admin message histories or staff directories.
 await db.put('snapshots',{ownerId:data.profile.id,savedAt:new Date().toISOString(),data:{...data,messages:[],users:[]}});
 db.close();
}
export async function readSnapshot(ownerId:string) { const db=await database();const row=await db.get('snapshots',ownerId);db.close();return row; }
export async function pendingRegistrations(ownerId:string) { const db=await database();const rows=await db.getAllFromIndex('registrations','ownerId',ownerId);db.close();return rows.sort((a,b)=>a.createdAt.localeCompare(b.createdAt)); }
export async function saveDraft(ownerId:string,value:unknown) { const db=await database();await db.put('drafts',{ownerId,value});db.close(); }
export async function readDraft(ownerId:string) { const db=await database();const row=await db.get('drafts',ownerId);db.close();return row?.value; }
export async function clearDraft(ownerId:string) { const db=await database();await db.delete('drafts',ownerId);db.close(); }
export function mergePending(data:AppData, rows:PendingRegistration[]):AppData {
 const women=[...data.women],donors=[...data.donors],pledges=[...data.pledges];
 for(const row of rows){
  const existing=women.find(w=>w.clinic_code===row.woman.clinic_code);
  if(existing&&!sameRegistration(existing,row.payload))continue;
  if(!existing)women.push(row.woman);
  const womanId=existing?.id??row.woman.id;
  for(const donor of row.donors){
   const shared=donors.find(d=>d.phone===donor.phone);
   if(!shared)donors.push(donor);
   const donorId=shared?.id??donor.id,pledge=row.pledges.find(p=>p.donor_id===donor.id);
   if(pledge&&!pledges.some(p=>p.woman_id===womanId&&p.donor_id===donorId))pledges.push({...pledge,woman_id:womanId,donor_id:donorId});
  }
 }
 return {...data,women,donors,pledges};
}
export async function localWorkspace(ownerId:string) { const snapshot=await readSnapshot(ownerId);if(!snapshot)return null;return mergePending(snapshot.data,await pendingRegistrations(ownerId)); }
export async function enqueueRegistration(ownerId:string,input:unknown) {
 const payload=registrationInputSchema.parse(input),snapshot=await readSnapshot(ownerId);
 if(!snapshot)throw new Error('Open your workspace online once before saving offline.');
 const saved=snapshot.data.women.find(w=>w.clinic_code===payload.clinic_code);
 if(saved&&!sameRegistration(saved,payload))throw new Error('This clinic code is already used by another record. Enter a different clinic code.');
 const existing=(await pendingRegistrations(ownerId)).find(row=>row.payload.clinic_code===payload.clinic_code);
 if(existing){if(JSON.stringify(existing.payload)!==JSON.stringify(payload))throw new Error('This clinic code is already pending. Review it before saving another record.');return existing;}
 const id=crypto.randomUUID(),createdAt=new Date().toISOString();
 const woman:Woman={id,clinic_code:payload.clinic_code,first_name:payload.first_name,age:payload.age,phone:payload.phone||null,blood_group:payload.blood_group,rh:payload.rh,expected_delivery_date:payload.expected_delivery_date,anc_facility_id:payload.anc_facility_id,delivery_facility_id:payload.delivery_facility_id,consent_given:true,consent_date:createdAt,notes:null,status:'active',created_at:createdAt};
 const donors:Donor[]=Array.from(new Map(payload.donors.map(d=>[d.phone,d])).values()).map(d=>({id:crypto.randomUUID(),full_name:d.full_name,phone:d.phone,relationship:d.relationship,blood_group:d.blood_group,rh:d.rh,group_source:d.blood_group==='unknown'?'unknown':'self_reported',last_donation_date:null,preferred_channel:d.preferred_channel,language:d.language,status:'active',donor_type:'family',sex:null,age:null,created_at:createdAt}));
 const pledges:Pledge[]=donors.map(d=>({id:crypto.randomUUID(),woman_id:id,donor_id:d.id,backup:payload.donors.find(input=>input.phone===d.phone)?.backup??false,pledge_status:'pending',eligibility_ok:null,confirmed_at:null,created_at:createdAt}));
 const row:PendingRegistration={id,ownerId,payload,createdAt,status:'pending',error:null,woman,donors,pledges};
 const db=await database();
 try{await db.put('registrations',row);await db.delete('drafts',ownerId);}
 catch(error){db.close();if(error instanceof DOMException&&error.name==='ConstraintError'){const raced=(await pendingRegistrations(ownerId)).find(row=>row.payload.clinic_code===payload.clinic_code);if(raced&&JSON.stringify(raced.payload)===JSON.stringify(payload))return raced;}throw error;}
 db.close();offlineChanged();return row;
}
export async function markRegistrationReview(row:PendingRegistration,error:string) {const db=await database();await db.put('registrations',{...row,status:'review',error});db.close();offlineChanged();}
export async function retryRegistration(id:string,ownerId:string) {const db=await database();const row=await db.get('registrations',id);if(row?.ownerId===ownerId)await db.put('registrations',{...row,status:'pending',error:null});db.close();offlineChanged();}
export async function removeRegistration(id:string,ownerId:string) {const db=await database();const row=await db.get('registrations',id);if(row?.ownerId===ownerId)await db.delete('registrations',id);db.close();offlineChanged();}
export async function clearOfflineAccount(ownerId:string) {
 const db=await database(),tx=db.transaction(['snapshots','registrations','drafts'],'readwrite');
 await tx.objectStore('snapshots').delete(ownerId);await tx.objectStore('drafts').delete(ownerId);
 const keys=await tx.objectStore('registrations').index('ownerId').getAllKeys(ownerId);for(const key of keys)await tx.objectStore('registrations').delete(key);
 await tx.done;db.close();offlineChanged();
}