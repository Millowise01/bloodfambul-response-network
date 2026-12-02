import { z } from 'zod';
import type { AppData, Donor } from './bloodfambul.types';
import { compatibility, recentlyDonated } from './compatibility';
export const bloodRequestSchema=z.object({blood_group:z.enum(['A','B','AB','O']),rh:z.enum(['pos','neg']),units:z.number().int().min(1).max(4),urgency:z.enum(['planned','urgent','critical'])});
export type BloodRequest=z.infer<typeof bloodRequestSchema>;
export const rankingSchema=z.object({ranked:z.array(z.object({candidate_id:z.string(),explanation:z.string()}).strict())}).strict();
export type RankOutput=z.infer<typeof rankingSchema>;
export type CallingCandidate={donor:Donor;backup:boolean;groupSource:string};
export function callingCandidates(data:Pick<AppData,'donors'|'pledges'|'women'>,request:BloodRequest,now=new Date()):CallingCandidate[]{
 return data.donors.flatMap(donor=>{
  const pledges=data.pledges.filter(p=>p.donor_id===donor.id&&p.pledge_status==='confirmed'&&p.eligibility_ok===true&&data.women.some(w=>w.id===p.woman_id&&w.consent_given&&w.status==='active'));
  if(donor.status!=='active'||!['A','B','AB','O'].includes(donor.blood_group)||!['pos','neg'].includes(donor.rh)||!pledges.length||recentlyDonated(donor.last_donation_date,now)||compatibility(request,donor)!=='likely compatible')return [];
  return [{donor,backup:pledges.every(p=>p.backup),groupSource:donor.group_source}];
 });
}
export function validateRanking(output:RankOutput,candidates:CallingCandidate[]){
 const ids=candidates.map((_,index)=>`D${index+1}`);
 const received=output.ranked.map(row=>row.candidate_id);
 if(received.length!==ids.length||new Set(received).size!==ids.length||received.some(id=>!ids.includes(id)))throw new Error('The AI result could not be verified. No calling list was accepted.');
 return output.ranked.map(row=>{
  const candidate=candidates[ids.indexOf(row.candidate_id)];if(!candidate)throw new Error('Unknown donor in AI response');
  return {donor_id:candidate.donor.id,explanation:row.explanation.trim().slice(0,220),backup:candidate.backup};
 });
}