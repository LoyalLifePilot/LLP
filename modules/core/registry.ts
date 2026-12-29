import { bus } from './events';
import { logger } from './logger';
import { getSupabase } from '@/lib/supabase';
import { config } from '@/lib/config';
import { storage } from '@/lib/storage';
import type { AppContext } from './types';

/**
 * Describes a single feature module. Registering a module is a pure side effect
 * (see each module's index.ts), so the app can be assembled from any set of
 * modules without changing core code.
 */
export interface ModuleManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  enabled: boolean;
  capabilities?: string[];
  init?: (ctx: AppContext) => Promise<void> | void;
  dispose?: () => Promise<void> | void;
}

class ModuleRegistry {
  private modules = new Map<string, ModuleManifest>();

  register(m: ModuleManifest): void {
    if (this.modules.has(m.id)) {
      logger.warn('registry', `module "${m.id}" already registered; ignoring duplicate`);
      return;
    }
    this.modules.set(m.id, m);
    bus.emit('module.registered', { id: m.id, name: m.name });
    logger.info('registry', `registered module "${m.id}" v${m.version}`);
  }

  get(id: string): ModuleManifest | undefined {
    return this.modules.get(id);
  }

  all(): ModuleManifest[] {
    return [...this.modules.values()];
  }

  enabled(): ModuleManifest[] {
    return this.all().filter((m) => m.enabled);
  }

  async initAll(ctx: AppContext): Promise<void> {
    const order = this.enabled().sort((a, b) => a.id.localeCompare(b.id));
    for (const m of order) {
      try {
        await m.init?.(ctx);
        bus.emit('module.initialized', { id: m.id });
        logger.info('registry', `initialized "${m.id}"`);
      } catch (e) {
        logger.error('registry', `init failed for "${m.id}":`, e);
        bus.emit('module.error', { id: m.id, error: String(e) });
      }
    }
  }

  async disposeAll(): Promise<void> {
    for (const m of this.all()) {
      try {
        await m.dispose?.();
      } catch (e) {
        logger.error('registry', `dispose failed for "${m.id}":`, e);
      }
    }
  }
}

export const registry = new ModuleRegistry();
