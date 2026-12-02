import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import type { AppData } from '@/lib/bloodfambul.types';
import { comingTransitions } from '@/lib/coming-replies';

let audio: AudioContext | null = null;
export function armReplySound() {
 try {
  audio ??= new AudioContext();
  if (audio.state === 'suspended') void audio.resume().catch(() => {});
 } catch { /* Sound is optional on unsupported phones. */ }
}
export function playComingAlert() {
 try {
  if (audio?.state === 'running') {
   const start = audio.currentTime;
   for (const [offset, frequency] of [[0, 660], [0.2, 880]]) {
    if (offset === undefined || frequency === undefined) continue;
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start + offset);
    gain.gain.linearRampToValueAtTime(0.15, start + offset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + offset + 0.18);
    oscillator.connect(gain); gain.connect(audio.destination);
    oscillator.start(start + offset); oscillator.stop(start + offset + 0.2);
   }
  }
 } catch { /* A visual alert still works if audio is blocked. */ }
 try { navigator.vibrate?.([180, 100, 180]); } catch { /* Unsupported device. */ }
}

export function useComingAlerts(data: AppData | undefined) {
 const previous = useRef<Map<string, string> | null>(null);
 const owner = useRef<string | null>(null);
 useEffect(() => {
  const arm = () => armReplySound();
  document.addEventListener('pointerdown', arm);
  document.addEventListener('keydown', arm);
  return () => { document.removeEventListener('pointerdown', arm); document.removeEventListener('keydown', arm); };
 }, []);
 useEffect(() => {
  if (!data) return;
  if (owner.current !== data.profile.id) { owner.current = data.profile.id; previous.current = null; }
  const { snapshot, coming } = comingTransitions(previous.current, data.replies);
  previous.current = snapshot;
  if (!['ward_midwife', 'anc_midwife', 'admin'].includes(data.profile.role)) return;
  const relevant = coming.filter(reply => data.requests.some(request => request.id === reply.request_id && ['open', 'fulfilled', 'escalated_to_blood_bank'].includes(request.status)));
  if (!relevant.length) return;
  for (const reply of relevant) {
   const donor = data.donors.find(donor => donor.id === reply.donor_id);
   toast.success(`${donor?.full_name ?? 'A donor'} is coming`, { id: `coming-${reply.id}`, duration: 7000 });
  }
  if (localStorage.getItem('bloodfambul-reply-alerts') !== 'off') playComingAlert();
 }, [data]);
}