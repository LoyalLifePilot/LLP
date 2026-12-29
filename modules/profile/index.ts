import { registry } from '@/modules/core/registry';
import { useProfile } from './store';

/** Profile module: life-profile catalog, encrypted persistence, and store. */
registry.register({
  id: 'profile',
  name: 'Life profile',
  version: '1.0.0',
  description: 'Stores the encrypted personal and professional life profile.',
  enabled: true,
  capabilities: ['profile.read', 'profile.write'],
  init: () => {
    // Profile is loaded per-user after sign-in (see modules/auth).
  },
  dispose: () => useProfile.getState().reset(),
});

export * from './schema';
export * from './types';
export { useProfile, isAnswered, completionStats, profileSummary } from './store';
