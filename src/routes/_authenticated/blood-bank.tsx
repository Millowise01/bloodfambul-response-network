import { createFileRoute } from '@tanstack/react-router';
import { BloodBank } from '@/components/bloodfambul/emergencies';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/blood-bank')({head:()=>metadata('Incoming donors','Record blood bank arrivals and tested blood groups.'),component:Page});
function Page(){return <Shell allowed={['blood_bank', 'admin']}><BloodBank/></Shell>;}
