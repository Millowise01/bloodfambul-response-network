import type { Database, Json } from '@/integrations/supabase/types';
type Row<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type Role = 'anc_midwife' | 'ward_midwife' | 'blood_bank' | 'admin';
export type Woman = Row<'women'>;
export type Donor = Row<'donors'>;
export type Pledge = Row<'pledges'>;
export type Emergency = Row<'emergency_requests'>;
export type Profile = Row<'profiles'> & { role: Role };
export type Incoming = Pick<Donor,'full_name'|'phone'|'blood_group'|'rh'|'group_source'> & Pick<Row<'replies'>,'id'|'request_id'|'donor_id'|'response'|'arrived_at'|'tested_group'|'tested_rh'>;
export interface AppData {
 profile: Profile; facilities: Row<'facilities'>[]; women: Woman[]; donors: Donor[]; pledges: Pledge[];
 requests: Emergency[]; alerts: Row<'alerts'>[]; replies: Row<'replies'>[]; incoming: Incoming[];
 messages: Row<'message_log'>[]; users: Profile[]; settings: Row<'settings'>;
}
export type Payload = Record<string, Json>;
export const safety = 'BloodFambul helps you reach pledged donors. All blood is screened and cross-matched by the blood bank.';
export const roleNames: Record<Role,string> = {anc_midwife:'ANC midwife',ward_midwife:'Ward midwife',blood_bank:'Blood bank',admin:'Administrator'};