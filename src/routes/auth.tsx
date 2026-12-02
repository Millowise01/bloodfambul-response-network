import { createFileRoute } from '@tanstack/react-router';
import { Login } from '@/components/bloodfambul/login';
import { metadata } from '@/lib/metadata';
export const Route=createFileRoute('/auth')({head:()=>metadata('Staff sign in','Secure staff sign in for BloodFambul antenatal care, maternity wards, blood banks and administrators.'),component:Login});