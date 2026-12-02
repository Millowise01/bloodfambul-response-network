import { createFileRoute } from '@tanstack/react-router';
import { Overview } from '@/components/bloodfambul/overview';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/home')({head:()=>metadata('Your care overview','Role-aware family donor readiness and active donor calls.'),component:Page});
function Page(){return <Shell><Overview/></Shell>;}
