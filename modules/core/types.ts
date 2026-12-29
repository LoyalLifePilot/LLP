import type { SupabaseClient } from '@supabase/supabase-js';
import type { AppConfig } from '@/lib/config';
import type { EventBus } from './events';
import type { storage as Storage } from '@/lib/storage';

/**
 * The shared runtime context handed to every module on init. Because modules
 * only ever touch `ctx` (never each other), the core itself can be swapped.
 */
export interface AppContext {
  supabase: SupabaseClient;
  config: AppConfig;
  bus: EventBus;
  storage: typeof Storage;
}
