import Constants from 'expo-constants';
import { getSupabase } from '@/lib/supabase';

export type UpdateInfo = { version: string; apkPage: string; notes: string | null };

/** Numeric compare of versions like "1.2.0". Returns >0 when a is newer than b. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

export function installedVersion(): string {
  return Constants.expoConfig?.version ?? '0.0.0';
}

/** Returns the newest release if it is newer than the installed app, otherwise null. */
export async function checkForUpdate(): Promise<UpdateInfo | null> {
  const { data, error } = await getSupabase()
    .from('app_releases')
    .select('version, apk_page, notes, released_at')
    .order('released_at', { ascending: false })
    .limit(1);
  if (error) throw error;
  const latest = data?.[0];
  if (!latest) return null;
  if (compareVersions(latest.version, installedVersion()) <= 0) return null;
  return { version: latest.version, apkPage: latest.apk_page, notes: latest.notes };
}
