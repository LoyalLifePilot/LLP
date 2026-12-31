import { Tabs } from 'expo-router';
import { colors } from '@/lib/theme';
import { AppState, Platform } from 'react-native';
import { useEffect } from 'react';
import { useAuth } from '@/modules/auth';
import { useInbox, registerPush, setupNotifications } from '@/modules/agent';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const icon = (name: 'home' | 'briefcase' | 'chatbubble-ellipses' | 'person') =>
  ({ color, size, focused }: any) => (
    <Ionicons name={focused ? name : (`${name}-outline` as any)} size={size} color={color} />
  );

export default function AppTabs() {
  const userId = useAuth((s) => s.user?.id ?? null);
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (!userId) return;
    setupNotifications();
    registerPush(userId)
      .then((token) => {
        useInbox.setState({ notice: token ? null : 'Notifications are off. Open phone Settings, then Apps, LLP, Notifications, and turn them on.' });
      })
      .catch((e) => useInbox.setState({ notice: 'Notifications could not be set up: ' + (e as Error).message }));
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
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          height: 62 + (Platform.OS === 'web' ? 0 : insets.bottom),
          paddingBottom: Platform.OS === 'web' ? 8 : Math.max(insets.bottom, 8),
          paddingTop: 6,
        },
        tabBarItemStyle: { paddingVertical: 2 },
        tabBarShowLabel: true,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600', marginTop: 0 },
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
