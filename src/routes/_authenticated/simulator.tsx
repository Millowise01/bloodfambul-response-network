import { createFileRoute } from '@tanstack/react-router';
import { Simulator } from '@/components/bloodfambul/simulator';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/simulator')({head:()=>metadata('Phone simulator','Demonstrate donor pledge and emergency replies without real SMS.'),component:Page});
function Page(){return <Shell allowed={['admin']}><Simulator/></Shell>;}
