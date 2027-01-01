import { registry } from '@/modules/core/registry';

/** Update notice: tells the owner when a newer app version is published. The owner installs it. */
registry.register({
  id: 'updates',
  name: 'App updates',
  version: '1.0.0',
  description: 'Shows a notice when a newer app version is available.',
  enabled: true,
  capabilities: ['updates.notice'],
});

export { useUpdates } from './store';
export { compareVersions, installedVersion, type UpdateInfo } from './service';
