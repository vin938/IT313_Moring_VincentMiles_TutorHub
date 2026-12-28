import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/services/supabase';
import * as authApi from '@/services/authApi';

type AuthValue = { session: Session | null; isGuest: boolean; loading: boolean; signIn: (email: string, password: string) => Promise<void>; register: (email: string, password: string) => Promise<void>; signOut: () => Promise<void>; continueAsGuest: () => void };
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const fallbackTimer = setTimeout(() => { if (active) setLoading(false); }, 5000);
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsGuest(false);
      setLoading(false);
    });
    void supabase.auth.getSession()
      .then(({ data }) => { if (active) setSession(data.session); })
      .catch(() => { if (active) setSession(null); })
      .finally(() => { if (active) { clearTimeout(fallbackTimer); setLoading(false); } });
    return () => { active = false; clearTimeout(fallbackTimer); listener.subscription.unsubscribe(); };
  }, []);

  const value = useMemo<AuthValue>(() => ({
    session, isGuest, loading,
    signIn: async (email, password) => { const next = await authApi.signIn(email, password); setSession(next); setIsGuest(false); },
    register: async (email, password) => { const next = await authApi.register(email, password); if (next) setSession(next); else throw new Error('Check your email to confirm your account, then sign in.'); },
    signOut: async () => { await authApi.signOut(); setSession(null); setIsGuest(false); },
    continueAsGuest: () => setIsGuest(true),
  }), [session, isGuest, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
