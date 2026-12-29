export { bus } from './events';
export type { EventHandler } from './events';
export { registry } from './registry';
export type { ModuleManifest } from './registry';
export type { AppContext } from './types';
export { logger } from './logger';

import { getSupabase } from '@/lib/supabase';
import { config } from '@/lib/config';
import { bus } from './events';
import { registry } from './registry';
import { storage } from '@/lib/storage';
import type { AppContext } from './types';

let ctx: AppContext | null = null;

/** Lazily build the shared runtime context. */
export function getAppContext(): AppContext {
  if (!ctx) {
    ctx = {
      supabase: getSupabase(),
      config,
      bus,
      storage,
    };
  }
  return ctx;
}

/** Initialize every enabled module exactly once. */
export async function bootstrapModules(): Promise<void> {
  await registry.initAll(getAppContext());
  bus.emit('app.bootstrapped', { modules: registry.enabled().map((m) => m.id) });
}
