import { createFileRoute } from '@tanstack/react-router';
import { PendingItems } from '@/components/bloodfambul/offline-workspace';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/pending')({head:()=>metadata('Pending registrations','Phone-local registrations awaiting a secure sync to BloodFambul.'),component:()=> <Shell><PendingItems/></Shell>});