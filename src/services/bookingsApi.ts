import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/services/supabase';
import type { Booking } from '@/types/tutoring';

const STORAGE_KEY = 'tutorhub:bookings:v1';
async function readLocal(): Promise<Booking[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as Booking[]) : [];
}

export async function getBookings(userId: string): Promise<Booking[]> {
  if (supabase) {
    const { data, error } = await supabase.from('bookings').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Booking[];
  }
  return (await readLocal()).filter((booking) => booking.user_id === userId);
}

export async function createBooking(input: Pick<Booking, 'user_id' | 'session_id' | 'student_id' | 'topic'>): Promise<Booking> {
  if (supabase) {
    const { data, error } = await supabase.from('bookings').insert({ session_id: input.session_id, student_id: input.student_id, topic: input.topic }).select().single();
    if (error) throw error;
    return data as Booking;
  }
  const all = await readLocal();
  if (all.some((booking) => booking.user_id === input.user_id && booking.session_id === input.session_id)) throw new Error('You already booked this session.');
  const booking: Booking = { ...input, id: Date.now(), checked_in: false, created_at: new Date().toISOString() };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([booking, ...all]));
  return booking;
}

export async function cancelBooking(bookingId: number): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('bookings').delete().eq('id', bookingId);
    if (error) throw error;
    return;
  }
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify((await readLocal()).filter((booking) => booking.id !== bookingId)));
}

export async function markCheckedIn(bookingId: number): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('bookings').update({ checked_in: true }).eq('id', bookingId);
    if (error) throw error;
    return;
  }
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify((await readLocal()).map((booking) => booking.id === bookingId ? { ...booking, checked_in: true } : booking)));
}
