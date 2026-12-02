import { createFileRoute } from '@tanstack/react-router';
import { Staff } from '@/components/bloodfambul/administration';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/users')({head:()=>metadata('Staff and access','Manage BloodFambul staff roles and facility access.'),component:Page});
function Page(){return <Shell allowed={['admin']}><Staff/></Shell>;}
