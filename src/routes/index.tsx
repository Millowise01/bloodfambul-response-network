import { createFileRoute } from '@tanstack/react-router';
import { Login } from '@/components/bloodfambul/login';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/')({head:()=>metadata('Family donors, ready before the emergency','BloodFambul brings family donor pledges and maternity care together in Sierra Leone.'),component:Login});
