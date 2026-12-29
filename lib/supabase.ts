import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { config, isConfigured } from './config';
import { Platform } from 'react-native';

/**
 * Supabase auth storage adapter backed by AsyncStorage so the session survives
 * app restarts on every platform (native + web). Supabase's web localStorage
 * default is overridden because on native there is no localStorage.
 */
const authStorage = {
  getItem: (key: string) => AsyncStorage.getItem(key),
  setItem: (key: string, value: string) => AsyncStorage.setItem(key, value),
  removeItem: (key: string) => AsyncStorage.removeItem(key),
};

let client: SupabaseClient | null = null;
let isPlaceholder = false;

export function getSupabase(): SupabaseClient {
  if (client) return client;

  if (!isConfigured) {
    // Build a harmless placeholder so the UI can still render the "please
    // configure me" screen instead of crashing. No network calls will succeed.
    isPlaceholder = true;
    client = createClient('https://placeholder.supabase.co', 'public-anon-key-placeholder', {
      auth: { storage: authStorage, persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    return client;
  }

  client = createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: {
      storage: authStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: Platform.OS === 'web',
    },
  });
  return client;
}

export function isPlaceholderClient(): boolean {
  return isPlaceholder;
}
