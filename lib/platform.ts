import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

/**
 * Helpers for deep links and OAuth redirects that work identically on web and
 * native. On native we use the custom URL scheme (`llp://`); on web we use the
 * current origin so Supabase can redirect back after Google sign-in.
 */
export function getRedirectUrl(): string {
  if (Platform.OS === 'web') {
    return typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://localhost:8081';
  }
  // e.g. "llp://" — Supabase will append "?code=..." which we capture below.
  return Linking.createURL('/');
}

/** Extracts a PKCE `code` (or legacy `access_token`) from a redirect URL. */
export function parseAuthFromUrl(url: string): { code?: string; accessToken?: string; refreshToken?: string } {
  try {
    const u = new URL(url);
    const hash = new URLSearchParams(u.hash.replace(/^#/, ''));
    const query = u.searchParams;
    return {
      code: query.get('code') ?? hash.get('code') ?? undefined,
      accessToken: query.get('access_token') ?? hash.get('access_token') ?? undefined,
      refreshToken: query.get('refresh_token') ?? hash.get('refresh_token') ?? undefined,
    };
  } catch {
    return {};
  }
}

export function canOpenURL(url: string): Promise<boolean> {
  return Linking.canOpenURL(url);
}
