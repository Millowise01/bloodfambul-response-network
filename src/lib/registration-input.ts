import { z } from 'zod';
export const normalizedPhone = (phone: string) => phone.trim().replace(/[\s()-]/g, '');
const group = z.enum(['A','B','AB','O','unknown']);
const rh = z.enum(['pos','neg','unknown']);
export const donorInputSchema = z.object({
 full_name: z.string().trim().min(1).max(100), phone: z.string().transform(normalizedPhone).pipe(z.string().regex(/^\+[1-9][0-9]{7,14}$/)),
 relationship: z.string().max(60), blood_group: group, rh, preferred_channel: z.enum(['sms','voice']), language: z.enum(['en','kri']), backup: z.boolean(),
});
export const registrationInputSchema = z.object({
 clinic_code: z.string().trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9-]{2,39}$/), first_name: z.string().trim().min(1).max(80), age: z.number().int().min(10).max(65),
 phone: z.string().transform(normalizedPhone), blood_group: group, rh, expected_delivery_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
 anc_facility_id: z.uuid(), delivery_facility_id: z.uuid(), consent_given: z.literal(true), donors: z.array(donorInputSchema).max(100),
});
export type RegistrationInput = z.infer<typeof registrationInputSchema>;
export function sameRegistration(woman:{first_name:string;age:number;blood_group:string;rh:string;expected_delivery_date:string;anc_facility_id:string;delivery_facility_id:string},input:RegistrationInput){
 return woman.first_name===input.first_name&&woman.age===input.age&&woman.blood_group===input.blood_group&&woman.rh===input.rh&&woman.expected_delivery_date===input.expected_delivery_date&&woman.anc_facility_id===input.anc_facility_id&&woman.delivery_facility_id===input.delivery_facility_id;
}