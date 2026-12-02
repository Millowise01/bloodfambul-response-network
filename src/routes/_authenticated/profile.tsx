import { createFileRoute } from '@tanstack/react-router';
import { StaffProfile } from '@/components/bloodfambul/staff-profile';
import { Shell } from '@/components/bloodfambul/shared';
import { metadata } from '@/lib/metadata';
export const Route = createFileRoute('/_authenticated/profile')({ head: () => metadata('My staff profile', 'Your BloodFambul staff role, facility and donor reply alerts.'), component: Page });
function Page() { return <Shell><StaffProfile /></Shell>; }