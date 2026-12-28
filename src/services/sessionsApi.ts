import { DEMO_SESSIONS } from '@/data/demoSessions';
import { supabase } from '@/services/supabase';
import type { TutorSession } from '@/types/tutoring';

export async function getSessions(): Promise<TutorSession[]> {
  if (!supabase) return DEMO_SESSIONS;
  const { data, error } = await supabase.from('sessions').select('*').order('day').order('start_time');
  if (error) throw error;
  return (data ?? []) as TutorSession[];
}
