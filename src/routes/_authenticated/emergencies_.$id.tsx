import { createFileRoute } from '@tanstack/react-router';
import { ResponseBoard } from '@/components/bloodfambul/emergencies';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/emergencies_/$id')({head:()=>metadata('Live donor responses','Live responses, escalation and direct calls to pledged donors.'),component:Page});
function Page(){const {id}=Route.useParams();return <Shell allowed={['ward_midwife', 'blood_bank', 'admin']}><ResponseBoard id={id}/></Shell>;}
