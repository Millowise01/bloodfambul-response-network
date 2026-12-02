import { createFileRoute } from '@tanstack/react-router';
import { Registration } from '@/components/bloodfambul/registration';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/register/woman')({head:()=>metadata('Register a mother','Record consent, planned delivery and family donor pledges.'),component:Page});
function Page(){return <Shell allowed={['anc_midwife', 'admin']}><Registration/></Shell>;}
