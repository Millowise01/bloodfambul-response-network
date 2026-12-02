import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { fixture, registrationFixture } from '@/test/offline-fixture';
import { clearOfflineAccount, enqueueRegistration, localWorkspace, pendingRegistrations, readDraft, readSnapshot, saveDraft, saveSnapshot } from './offline-store';
import { syncRegistrations } from './offline-sync';
const owner=fixture.profile.id;
describe('Phone-local registration outbox',()=>{
 beforeEach(async()=>{await clearOfflineAccount(owner);await saveSnapshot(fixture);});
 it('stores a new woman, three donors and three unconfirmed pledges offline',async()=>{
  const row=await enqueueRegistration(owner,registrationFixture);
  expect(row.woman.blood_group).toBe('A');expect(row.woman.rh).toBe('neg');expect(row.donors).toHaveLength(3);expect(row.pledges).toHaveLength(3);expect(row.pledges.every(p=>p.pledge_status==='pending'&&p.eligibility_ok===null)).toBe(true);
  expect((await localWorkspace(owner))?.women).toHaveLength(1);
 });
 it('deduplicates repeated clinic codes on the same phone',async()=>{
  const first=await enqueueRegistration(owner,registrationFixture),second=await enqueueRegistration(owner,registrationFixture);
  expect(first.id).toBe(second.id);expect(await pendingRegistrations(owner)).toHaveLength(1);
 });
 it('deduplicates simultaneous local saves from two screens',async()=>{
  const [first,second]=await Promise.all([enqueueRegistration(owner,registrationFixture),enqueueRegistration(owner,registrationFixture)]);
  expect(first.id).toBe(second.id);expect(await pendingRegistrations(owner)).toHaveLength(1);
 });
 it('does not attach queued donors to a different woman with the same clinic code',async()=>{
  const row=await enqueueRegistration(owner,registrationFixture);
  await saveSnapshot({...fixture,women:[{...row.woman,first_name:'Different woman'}]});
  expect((await localWorkspace(owner))?.donors).toHaveLength(0);
  await expect(enqueueRegistration(owner,registrationFixture)).rejects.toThrow('another record');
 });
 it('normalizes donor phone numbers and stores one pledge per donor',async()=>{
  const d=registrationFixture.donors[0];if(!d)throw new Error('Missing fixture');
  const row=await enqueueRegistration(owner,{...registrationFixture,donors:[d,{...d,phone:'+232 99000-111'}]});
  expect(row.donors).toHaveLength(1);expect(row.pledges).toHaveLength(1);expect(row.donors[0]?.phone).toBe('+23299000111');
 });
 it('does not expose another signed-in account’s offline records',async()=>{
  await enqueueRegistration(owner,registrationFixture);expect(await localWorkspace('another-user')).toBeNull();expect(await pendingRegistrations('another-user')).toEqual([]);
 });
 it('keeps the pending record when the connection drops during sync',async()=>{
  await enqueueRegistration(owner,registrationFixture);await syncRegistrations(owner,async()=>{throw new TypeError('Failed to fetch');},()=>true);
  expect((await pendingRegistrations(owner))[0]?.status).toBe('pending');
 });
 it('removes a pending record after the saved Cloud result is acknowledged',async()=>{
  const row=await enqueueRegistration(owner,registrationFixture);const synced=await syncRegistrations(owner,async()=>({id:'saved-id',clinic_code:registrationFixture.clinic_code,duplicate:true}),()=>true);
  expect(synced).toEqual([{localId:row.id,id:'saved-id'}]);expect(await pendingRegistrations(owner)).toHaveLength(0);
 });
 it('retains conflicting registrations for staff review instead of dropping them',async()=>{
  await enqueueRegistration(owner,registrationFixture);await syncRegistrations(owner,async()=>{throw new Error('Clinic code already belongs to a different record');},()=>true);
  const row=(await pendingRegistrations(owner))[0];expect(row?.status).toBe('review');expect(row?.error).toBe('Clinic code already belongs to a different record');
 });
 it('clears drafts and phone-local records when that account signs out',async()=>{
  await enqueueRegistration(owner,registrationFixture);await saveDraft(owner,{first_name:'Draft'});await clearOfflineAccount(owner);
  expect(await readSnapshot(owner)).toBeUndefined();expect(await readDraft(owner)).toBeUndefined();expect(await pendingRegistrations(owner)).toEqual([]);
 });
});