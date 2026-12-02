import { createFileRoute } from '@tanstack/react-router';
import { DonorGuide } from '@/components/bloodfambul/donor-guide';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/donor-guide')({head:()=>metadata('AI donor calling guide','A staff-only AI calling guide for registered pledged donors; blood bank testing confirms compatibility.'),component:()=> <Shell allowed={['anc_midwife','ward_midwife','admin']}><DonorGuide/></Shell>});