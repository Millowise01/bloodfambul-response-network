import { createFileRoute } from '@tanstack/react-router';
import { RegisterChoice, type RegisterType } from '@/components/bloodfambul/register-choice';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
const types=['pregnant','woman','man','child'];
export const Route=createFileRoute('/_authenticated/register/')({validateSearch:(s:Record<string,unknown>):{type?:RegisterType}=>{const t=s['type'];return typeof t==='string'&&types.includes(t)?{type:t as RegisterType}:{};},head:()=>metadata('Register someone','Register a pregnant woman, a man or woman donor, or a child.'),component:Page});
function Page(){const {type}=Route.useSearch();return <Shell allowed={['anc_midwife','ward_midwife','admin']}><RegisterChoice type={type}/></Shell>;}
