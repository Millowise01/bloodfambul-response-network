import type { AppData } from '@/lib/bloodfambul.types';
import type { RegistrationInput } from '@/lib/registration-input';
export const fixture:AppData={
 profile:{id:'11111111-1111-4111-8111-111111111111',full_name:'Fictional ANC staff',facility_id:'00000000-0000-4000-8000-000000000002',created_at:'2026-11-26T00:00:00Z',role:'anc_midwife'},
 facilities:[],women:[],donors:[],pledges:[],requests:[],alerts:[],replies:[],incoming:[],messages:[],users:[],
 settings:{id:1,step2_minutes:5,step3_minutes:10,step4_minutes:20,demo_mode:true,sms_provider:'simulator',templates:{},created_at:'2026-11-26T00:00:00Z'},
};
export const registrationFixture:RegistrationInput={clinic_code:'BF-OFFLINE-001',first_name:'Fictional offline woman',age:26,phone:'',blood_group:'A',rh:'neg',expected_delivery_date:'2026-12-15',anc_facility_id:'00000000-0000-4000-8000-000000000002',delivery_facility_id:'00000000-0000-4000-8000-000000000001',consent_given:true,donors:[
 {full_name:'Fictional A negative',phone:'+23299000111',relationship:'Brother',blood_group:'A',rh:'neg',preferred_channel:'sms',language:'en',backup:false},
 {full_name:'Fictional O negative',phone:'+23299000112',relationship:'Cousin',blood_group:'O',rh:'neg',preferred_channel:'sms',language:'en',backup:false},
 {full_name:'Fictional unknown',phone:'+23299000113',relationship:'Uncle',blood_group:'unknown',rh:'unknown',preferred_channel:'sms',language:'en',backup:true},
]};