import { createFileRoute } from '@tanstack/react-router';
import { Emergencies } from '@/components/bloodfambul/emergencies';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/emergencies')({head:()=>metadata('Emergency requests','Monitor emergency family donor calls at your facility.'),component:Page});
function Page(){return <Shell allowed={['ward_midwife', 'blood_bank', 'admin']}><Emergencies/></Shell>;}
