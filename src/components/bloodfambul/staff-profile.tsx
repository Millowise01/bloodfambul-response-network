import { useEffect, useState } from 'react';
import { Volume2, VolumeX, LogOut, Building2, ShieldCheck, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { roleNames } from '@/lib/bloodfambul.types';
import { armReplySound, playComingAlert } from '@/hooks/use-coming-alerts';
import { useData, useLogout, PageTitle, Chip } from './shared';

export function StaffProfile() {
 const { data } = useData(), logout = useLogout();
 const [enabled, setEnabled] = useState(true);
 useEffect(() => { setEnabled(localStorage.getItem('bloodfambul-reply-alerts') !== 'off'); }, []);
 if (!data) return null;
 const facility = data.facilities.find(f => f.id === data.profile.facility_id);
 return <><PageTitle title="My profile" subtitle={data.profile.full_name} />
  <section className="profile-section"><UserRound className="text-teal" size={32} /><h2>{data.profile.full_name}</h2><Chip tone="teal">{roleNames[data.profile.role]}</Chip></section>
  <section className="profile-section"><h2 className="flex gap-3 items-center"><Building2 />Facility</h2><p>{facility?.name ?? 'All facilities'}</p></section>
  <section className="profile-section"><label className="grid grid-cols-[minmax(0,1fr)_auto] min-h-12 items-center gap-4 cursor-pointer" htmlFor="coming-alerts"><span className="min-w-0 flex items-center gap-3 text-lg font-semibold">{enabled ? <Volume2 /> : <VolumeX />}Coming reply alerts</span><Switch id="coming-alerts" aria-label="Sound and vibration for coming replies" checked={enabled} onCheckedChange={value => { setEnabled(value); localStorage.setItem('bloodfambul-reply-alerts', value ? 'on' : 'off'); if (value) armReplySound(); }} /></label><Button className="mt-5" variant="outline" disabled={!enabled} onClick={() => { armReplySound(); playComingAlert(); }}><Volume2 />Test sound & vibration</Button></section>
  <section className="profile-section"><div className="flex items-center gap-3 text-teal mb-5"><ShieldCheck />Authorised staff workspace</div><Button variant="outline" className="w-full text-primary" onClick={logout}><LogOut />Sign out</Button></section>
 </>;
}