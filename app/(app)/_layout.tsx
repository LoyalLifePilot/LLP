import { Tabs } from 'expo-router';
import { colors } from '@/lib/theme';
import { Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

const icon = (name: 'home' | 'briefcase' | 'chatbubble-ellipses' | 'person') =>
  ({ color, size, focused }: any) => (
    <Ionicons name={focused ? name : (`${name}-outline` as any)} size={size} color={color} />
  );

export default function AppTabs() {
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
    </Tabs>
  );
}
