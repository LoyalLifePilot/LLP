import { registry } from '@/modules/core/registry';
import { ITEMS, MANDATORY_IDS } from '@/modules/profile/schema';
import type { ItemDef } from '@/modules/profile/types';

/**
 * Onboarding module: decides the order of questions and whether the user has
 * finished the mandatory path. The screen lives in app/onboarding.tsx.
 */
export function onboardingQueue(): ItemDef[] {
  return ITEMS;
}

export function nextUnansweredIndex(
  answered: (id: string) => boolean,
  from = 0
): number {
  for (let i = from; i < ITEMS.length; i++) if (!answered(ITEMS[i].id)) return i;
  return -1;
}

export function mandatoryRemaining(answered: (id: string) => boolean): string[] {
  return MANDATORY_IDS.filter((id) => !answered(id));
}

registry.register({
  id: 'onboarding',
  name: 'Guided onboarding',
  version: '1.0.0',
  description: 'Point-by-point life-story onboarding with mandatory and optional items.',
  enabled: true,
  capabilities: ['onboarding.run'],
});
