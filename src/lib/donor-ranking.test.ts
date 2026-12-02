import { describe, expect, it } from 'vitest';
import { fixture } from '@/test/offline-fixture';
import { callingCandidates, validateRanking, type BloodRequest } from './donor-ranking';
import type { Donor, Pledge, Woman } from './bloodfambul.types';
const request:BloodRequest={blood_group:'A',rh:'neg',units:2,urgency:'critical'};
const woman:Woman={id:'woman',clinic_code:'BF-1',first_name:'Fictional woman',age:26,phone:null,blood_group:'A',rh:'neg',expected_delivery_date:'2026-12-15',anc_facility_id:'anc',delivery_facility_id:'ward',consent_given:true,consent_date:null,notes:null,status:'active',created_at:'2026-11-26'};
const donor:Donor={id:'donor',full_name:'Fictional donor',phone:'+23299000111',relationship:'Brother',blood_group:'O',rh:'neg',group_source:'tested',last_donation_date:null,preferred_channel:'sms',language:'en',status:'active',donor_type:'family',sex:null,age:null,created_at:'2026-11-26'};
const pledge:Pledge={id:'pledge',woman_id:'woman',donor_id:'donor',backup:false,pledge_status:'confirmed',confirmed_at:null,eligibility_ok:true,created_at:'2026-11-26'};
function candidates(d:Partial<Donor>={},p:Partial<Pledge>={}){return callingCandidates({...fixture,women:[woman],donors:[{...donor,...d}],pledges:[{...pledge,...p}]},request,new Date('2026-11-26T00:00:00Z'));}
describe('AI calling guide safety boundary',()=>{
 it('admits registered O-negative donors for an A-negative calling request',()=>expect(candidates().map(c=>c.donor.id)).toEqual(['donor']));
 it('never admits positive-Rh donors to an A-negative calling list',()=>expect(candidates({rh:'pos'})).toEqual([]));
 it('does not rank unknown groups',()=>expect(candidates({blood_group:'unknown',rh:'unknown'})).toEqual([]));
 it('does not rank withdrawn donors',()=>expect(candidates({status:'withdrawn'})).toEqual([]));
 it('does not rank unconfirmed pledges',()=>expect(candidates({}, {pledge_status:'pending'})).toEqual([]));
 it('does not override eligibility answers in critical mode',()=>expect(candidates({}, {eligibility_ok:false})).toEqual([]));
 it('does not rank a donor who donated within 90 days',()=>expect(candidates({last_donation_date:'2026-11-01'})).toEqual([]));
 it('rejects model-invented donor IDs',()=>expect(()=>validateRanking({ranked:[{candidate_id:'invented',explanation:'Call this donor'}]},candidates())).toThrow('could not be verified'));
 it('maps a verified pseudonymous model ID back to the registered donor',()=>expect(validateRanking({ranked:[{candidate_id:'D1',explanation:'Tested O-negative group and a confirmed pledge.'}]},candidates())[0]?.donor_id).toBe('donor'));
});