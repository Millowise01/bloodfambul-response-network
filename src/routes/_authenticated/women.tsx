import { createFileRoute } from '@tanstack/react-router';
import { WomenList } from '@/components/bloodfambul/overview';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/women')({head:()=>metadata('Women and donor plans','Women and their pledged family donors at your facility.'),component:Page});
function Page(){return <Shell allowed={['anc_midwife', 'ward_midwife', 'admin']}><WomenList/></Shell>;}
