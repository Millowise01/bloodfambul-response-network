export type ABO = 'A' | 'B' | 'AB' | 'O' | 'unknown';
export type Rh = 'pos' | 'neg' | 'unknown';
export function compatibility(woman: { blood_group: string; rh: string }, donor: { blood_group: string; rh: string }) {
  if ([woman.blood_group, woman.rh, donor.blood_group, donor.rh].includes('unknown')) return 'unknown';
  const abo = woman.blood_group === 'AB' || woman.blood_group === donor.blood_group || donor.blood_group === 'O';
  return abo && (woman.rh === 'pos' || donor.rh === 'neg') ? 'likely compatible' : 'not compatible';
}
export function recentlyDonated(date: string | null, now = new Date()) {
  return date !== null && now.getTime() - new Date(date).getTime() < 90 * 86400000;
}
export function donorTarget(units: number) { return units + 1; }
export function planStatus(count: number) { return count === 0 ? 'No donors' : count < 3 ? '1–2 confirmed' : '3+ confirmed'; }
export function dueSoon(date: string, now = new Date()) {
  const days = (new Date(date).getTime() - new Date(now.toISOString().slice(0, 10)).getTime()) / 86400000;
  return days >= 0 && days <= 28;
}