import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Central runtime configuration.
 *
 * Values are resolved in this order (first wins):
 *   1. EXPO_PUBLIC_* environment variables (best for local dev / CI)
 *   2. app.json `expo.extra` values (best for production builds)
 *   3. Sensible defaults
 *
 * Nothing here is a secret by itself. The Supabase *anon* key and the Gemini
 * *proxy* are public-by-design (the real Gemini key lives only inside the
 * Supabase Edge Function). Never place a real Gemini/Google secret in this file.
 */
export interface AppConfig {
  appName: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  googleClientId: string;
  geminiModel: string;
  /** When true the app talks to Supabase Edge Functions (recommended). */
  useEdgeProxy: boolean;
  /** Base URL for edge functions, derived from supabaseUrl. */
  edgeFunctionBase: string;
  encryptionEnabled: boolean;
  isWeb: boolean;
  isNative: boolean;
}

// NOTE: each EXPO_PUBLIC_* variable must be referenced literally so Expo can
// inline it at build time (dynamic lookups are stripped from production bundles).
const extra = ((Constants.expoConfig?.extra ?? {}) as Record<string, any>);

const supabaseUrl: string = process.env.EXPO_PUBLIC_SUPABASE_URL || extra.supabaseUrl || '';
const supabaseAnonKey: string = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || extra.supabaseAnonKey || '';
const googleClientId: string = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || extra.googleClientId || '';
const useEdgeProxy: boolean = (process.env.EXPO_PUBLIC_USE_EDGE_PROXY ?? extra.useEdgeProxy ?? true) as boolean;
const encryptionEnabled: boolean = (process.env.EXPO_PUBLIC_ENCRYPTION_ENABLED ?? extra.encryptionEnabled ?? true) as boolean;
const geminiModel: string = process.env.EXPO_PUBLIC_GEMINI_MODEL || extra.geminiModel || 'gemini-3.8-flash';

export const config: AppConfig = {
  appName: 'LLP: Loyal Life Pilot',
  supabaseUrl,
  supabaseAnonKey,
  googleClientId,
  geminiModel,
  useEdgeProxy,
  edgeFunctionBase: supabaseUrl ? `${supabaseUrl.replace(/\/$/, '')}/functions/v1` : '',
  encryptionEnabled,
  isWeb: Platform.OS === 'web',
  isNative: Platform.OS !== 'web',
};

export const isConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export function configWarnings(): string[] {
  const w: string[] = [];
  if (!isConfigured) {
    w.push(
      'Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY (see SETUP.md).'
    );
  }
  if (isConfigured && useEdgeProxy && !supabaseUrl.includes('supabase.co')) {
    w.push('Edge proxy is enabled but the Supabase URL looks unusual.');
  }
  return w;
}
