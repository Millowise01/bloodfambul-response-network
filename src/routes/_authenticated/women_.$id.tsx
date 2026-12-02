import { createFileRoute } from '@tanstack/react-router';
import { WomanProfile } from '@/components/bloodfambul/woman-profile';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/women_/$id')({head:()=>metadata('Family donor plan','Review consent and pledged family donors before birth.'),component:Page});
function Page(){const {id}=Route.useParams();return <Shell allowed={['anc_midwife', 'ward_midwife', 'admin']}><WomanProfile id={id}/></Shell>;}
