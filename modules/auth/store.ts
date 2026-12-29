import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabase } from '@/lib/supabase';
import { bus } from '@/modules/core/events';

interface AuthStore {
  status: 'loading' | 'signedOut' | 'signedIn';
  session: Session | null;
  user: User | null;
  init: () => void;
}

let subscribed = false;

export const useAuth = create<AuthStore>((set) => ({
  status: 'loading',
  session: null,
  user: null,
  init: () => {
    if (subscribed) return;
    subscribed = true;
    const supabase = getSupabase();
    supabase.auth.onAuthStateChange((event, session) => {
      set({
        session,
        user: session?.user ?? null,
        status: session ? 'signedIn' : 'signedOut',
      });
      bus.emit('auth.changed', { event, userId: session?.user?.id ?? null });
    });
    supabase.auth.getSession().then(({ data }) => {
      set({
        session: data.session,
        user: data.session?.user ?? null,
        status: data.session ? 'signedIn' : 'signedOut',
      });
    });
  },
}));
