import { registry } from '@/modules/core/registry';

/** Dashboard module: the profile overview and quick actions (UI in app/(app)/index.tsx). */
registry.register({
  id: 'dashboard',
  name: 'Dashboard',
  version: '1.0.0',
  description: 'Profile overview, completion progress and quick actions.',
  enabled: true,
  capabilities: ['ui.dashboard'],
});
