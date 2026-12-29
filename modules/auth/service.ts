import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { getSupabase } from '@/lib/supabase';
import { getRedirectUrl, parseAuthFromUrl } from '@/lib/platform';

WebBrowser.maybeCompleteAuthSession();

/**
 * Google scopes requested at sign-in. One consent screen covers the MVP
 * connectors: Gmail (read + drafts), Calendar, Docs, Sheets, Drive (files the
 * app creates or opens). Requesting them up front avoids repeated prompts.
 */
export const GOOGLE_SCOPES = [
  'openid',
  'email',
  'profile',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/documents',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
].join(' ');

export async function signInWithGoogle(): Promise<void> {
  const supabase = getSupabase();
  const redirectTo = getRedirectUrl();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      scopes: GOOGLE_SCOPES,
      skipBrowserRedirect: Platform.OS !== 'web',
      queryParams: { access_type: 'offline', prompt: 'consent' },
    },
  });
  if (error) throw error;

  if (Platform.OS === 'web') return; // browser navigates away and back

  if (!data?.url) throw new Error('Could not start Google sign-in.');
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success' || !result.url) {
    throw new Error('Sign-in was cancelled.');
  }
  const { code, accessToken, refreshToken } = parseAuthFromUrl(result.url);
  if (code) {
    const { error: exErr } = await supabase.auth.exchangeCodeForSession(code);
    if (exErr) throw exErr;
  } else if (accessToken && refreshToken) {
    const { error: setErr } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (setErr) throw setErr;
  } else {
    throw new Error('Google sign-in did not return a session.');
  }
}

export async function signOut(): Promise<void> {
  await getSupabase().auth.signOut();
}
