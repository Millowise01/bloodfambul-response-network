import { createFileRoute } from '@tanstack/react-router';
import { SettingsPage } from '@/components/bloodfambul/administration';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/settings')({head:()=>metadata('Settings','Manage escalation timings and English and Krio donor messages.'),component:Page});
function Page(){return <Shell allowed={['admin']}><SettingsPage/></Shell>;}
