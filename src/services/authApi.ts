import { supabase } from '@/services/supabase';

export async function signIn(email: string, password: string) {
  if (!supabase) throw new Error('Add your Supabase URL and public key to .env to enable account sign-in.');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error('We could not sign you in. Check your email and password.');
  return data.session;
}

export async function register(email: string, password: string) {
  if (!supabase) throw new Error('Add your Supabase URL and public key to .env to enable account registration.');
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error('We could not create your account. Please check your details and try again.');
  return data.session;
}

export async function signOut() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error('Sign out did not finish. Please try again.');
}
