import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { getSupabase } from '@/lib/supabase';

export type AgentMessage = {
  id: string;
  sender: 'coder' | 'app';
  kind: 'info' | 'question' | 'blocker' | 'done';
  needs_owner: boolean;
  body: string;
  created_at: string;
  read_at: string | null;
};

/** Shows notifications even when the app is open. */
export function setupNotifications(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

/** Asks for permission and saves this phone's notification address, so messages can reach it. */
export async function registerPush(userId: string): Promise<string | null> {
  if (Platform.OS === 'web' || !Device.isDevice) return null;
  const projectId = (Constants.expoConfig?.extra as any)?.eas?.projectId as string | undefined;
  if (!projectId) return null;
  const perm = await Notifications.requestPermissionsAsync();
  if (perm.status !== 'granted') return null;
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  const { error } = await getSupabase()
    .from('push_devices')
    .upsert({ user_id: userId, expo_token: token, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  if (error) throw error;
  return token;
}

export async function loadInbox(userId: string): Promise<AgentMessage[]> {
  const { data, error } = await getSupabase()
    .from('agent_messages')
    .select('id, sender, kind, needs_owner, body, created_at, read_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data ?? []) as AgentMessage[];
}

export async function markRead(userId: string, ids: string[]): Promise<void> {
  if (!ids.length) return;
  const { error } = await getSupabase()
    .from('agent_messages')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', userId)
    .in('id', ids);
  if (error) throw error;
}

/** Lets the in-app agent answer the builder (stored in the same inbox table). */
export async function replyToCoder(userId: string, body: string): Promise<void> {
  const { error } = await getSupabase()
    .from('agent_messages')
    .insert({ user_id: userId, sender: 'app', kind: 'info', needs_owner: false, body });
  if (error) throw error;
}
