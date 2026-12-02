import { createFileRoute } from '@tanstack/react-router';
import { GivingBlood } from '@/components/bloodfambul/giving-blood';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/giving-blood')({head:()=>metadata('What happens when you give blood','Simple English and Krio facts for families: who can donate, testing, no payment, and time.'),component:()=> <Shell allowed={['anc_midwife','ward_midwife','blood_bank','admin']}><GivingBlood/></Shell>});
