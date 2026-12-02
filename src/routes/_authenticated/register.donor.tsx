import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { VolunteerRegistration } from '@/components/bloodfambul/volunteer';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/register/donor')({validateSearch:z.object({sex:z.enum(['male','female']).default('male')}),head:()=>metadata('Register a volunteer donor','Register a man or woman aged 18–65 as a volunteer blood donor.'),component:Page});
function Page(){const {sex}=Route.useSearch();return <Shell allowed={['anc_midwife','ward_midwife','admin']}><VolunteerRegistration key={sex} sex={sex}/></Shell>;}
