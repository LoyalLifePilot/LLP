import { registry } from '@/modules/core/registry';
import { useAuth } from './store';

/** Auth module: Google sign-in through Supabase Auth (Gmail account). */
registry.register({
  id: 'auth',
  name: 'Sign-in',
  version: '1.0.0',
  description: 'Gmail / Google sign-in via Supabase Auth.',
  enabled: true,
  capabilities: ['auth.session'],
  init: () => useAuth.getState().init(),
});

export { useAuth } from './store';
export { signInWithGoogle, signOut, GOOGLE_SCOPES } from './service';
