import { createFileRoute } from '@tanstack/react-router';
import { Facilities } from '@/components/bloodfambul/administration';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/facilities')({head:()=>metadata('Facilities','Manage antenatal clinics, delivery facilities and blood banks.'),component:Page});
function Page(){return <Shell allowed={['admin']}><Facilities/></Shell>;}
