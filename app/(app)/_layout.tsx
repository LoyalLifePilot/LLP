import { Tabs } from 'expo-router';
import { colors } from '@/lib/theme';
import { AppState, Platform } from 'react-native';
import { useEffect } from 'react';
import { useAuth } from '@/modules/auth';
import { useInbox, registerPush, setupNotifications } from '@/modules/agent';
import Ionicons from '@expo/vector-icons/Ionicons';

const icon = (name: 'home' | 'briefcase' | 'chatbubble-ellipses' | 'person') =>
  ({ color, size, focused }: any) => (
    <Ionicons name={focused ? name : (`${name}-outline` as any)} size={size} color={color} />
  );

export default function AppTabs() {
  const userId = useAuth((s) => s.user?.id ?? null);
  useEffect(() => {
    if (!userId) return;
    setupNotifications();
    registerPush(userId).catch(() => {});
    const load = () => useInbox.getState().load(userId);
    load();
    const timer = setInterval(load, 60000);
    const sub = AppState.addEventListener('change', (st) => st === 'active' && load());
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [userId]);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line, height: Platform.OS === 'web' ? 62 : undefined },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="career" options={{ title: 'Career', tabBarIcon: icon('briefcase') }} />
      <Tabs.Screen name="advisor" options={{ title: 'Advisor', tabBarIcon: icon('chatbubble-ellipses') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person') }} />
      <Tabs.Screen name="inbox" options={{ href: null, title: 'Inbox' }} />
    </Tabs>
  );
}
