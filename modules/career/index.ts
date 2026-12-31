import { registry } from '@/modules/core/registry';
import { useCareer } from './store';

/** Career module: builds a CV and a LinkedIn profile from the life profile. */
registry.register({
  id: 'career',
  name: 'Career studio',
  version: '1.0.0',
  description: 'Writes and saves a CV and LinkedIn profile from your profile.',
  enabled: true,
  capabilities: ['career.cv', 'career.linkedin'],
  dispose: () => useCareer.getState().reset(),
});

export { useCareer } from './store';
export type { Doc, DocKind } from './service';

export { exportPdf, exportWord } from './export';
