import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/bloodfambul/dashboard';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/dashboard')({head:()=>metadata('Readiness dashboard','Family donor readiness and response metrics by facility.'),component:Page});
function Page(){return <Shell allowed={['admin']}><Dashboard/></Shell>;}
