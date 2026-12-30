import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { bootstrapModules } from '@/modules';
import { useAuth } from '@/modules/auth';
import { useProfile } from '@/modules/profile';
import { colors, font, space } from '@/lib/theme';
import { Button } from '@/components/ui/Button';
import { Text, View } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    bootstrapModules().finally(() => {
      useAuth.getState().init();
      SplashScreen.hideAsync();
    });
  }, []);

  return (
    <SafeAreaProvider>
      <ProfileSync />
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'fade' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="onboarding" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="(app)" />
      </Stack>
    </SafeAreaProvider>
  );
}

/** Keeps the profile in sync with whoever is signed in. */
function ProfileSync() {
  const status = useAuth((s) => s.status);
  const userId = useAuth((s) => s.user?.id ?? null);
  useEffect(() => {
    if (status === 'signedIn' && userId) useProfile.getState().load(userId);
    if (status === 'signedOut') useProfile.getState().reset();
  }, [status, userId]);
  return null;
}

/** Shows a readable message instead of a blank white screen if something breaks. */
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <View style={{ flex: 1, padding: space.lg, justifyContent: 'center', gap: space.md, backgroundColor: colors.bg }}>
      <Text style={font.title}>Something went wrong</Text>
      <Text style={font.body}>{error?.message ?? 'Unknown error'}</Text>
      <Button title="Try again" onPress={retry} />
    </View>
  );
}
