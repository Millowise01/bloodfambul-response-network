import { describe, expect, it } from 'vitest';
import { compatibility, recentlyDonated, donorTarget, planStatus, dueSoon } from './compatibility';
describe('Red cell calling guide', () => {
 const accepts: Record<string,string[]> = { O:['O'], A:['A','O'], B:['B','O'], AB:['AB','A','B','O'] };
 for (const w of ['O','A','B','AB']) for (const d of ['O','A','B','AB']) for (const wr of ['pos','neg']) for (const dr of ['pos','neg']) {
  it(`${w} ${wr} receiving ${d} ${dr}`, () => {
   expect(compatibility({blood_group:w,rh:wr},{blood_group:d,rh:dr})).toBe(accepts[w]?.includes(d) && (wr==='pos'||dr==='neg') ? 'likely compatible':'not compatible');
  });
 }
 it('unknown in any group field remains unknown', () => {
  for (const field of ['blood_group','rh']) for (const side of ['woman','donor']) {
   const w={blood_group:'O',rh:'pos'}, d={blood_group:'O',rh:'neg'};
   Object.assign(side==='woman'?w:d,{[field]:'unknown'});
   expect(compatibility(w,d)).toBe('unknown');
  }
 });
 it('skips donations less than 90 days ago but not exactly 90', () => {
  const now=new Date('2026-11-26T00:00:00Z');
  expect(recentlyDonated('2026-08-29',now)).toBe(true);
  expect(recentlyDonated('2026-08-28',now)).toBe(false);
 });
 it('targets requested units plus one spare',()=>expect([1,2,3,4].map(donorTarget)).toEqual([2,3,4,5]));
 it('requires three confirmed donors for green',()=>expect([0,1,2,3,4].map(planStatus)).toEqual(['No donors','1–2 confirmed','1–2 confirmed','3+ confirmed','3+ confirmed']));
 it('due soon includes only the next four weeks',()=>{
  const now=new Date('2026-11-26T12:00:00Z');
  expect(dueSoon('2026-12-24',now)).toBe(true);expect(dueSoon('2026-12-25',now)).toBe(false);expect(dueSoon('2026-11-25',now)).toBe(false);
 });
});