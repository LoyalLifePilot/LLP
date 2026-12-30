import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { isConfigured, configWarnings } from '@/lib/config';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/modules/auth';
import { useProfile, MANDATORY_IDS, isAnswered } from '@/modules/profile';
import { colors, font, space } from '@/lib/theme';

/** Decides where the user should be: setup, login, onboarding, or the app. */
export default function Gate() {
  const status = useAuth((s) => s.status);
  const loaded = useProfile((s) => s.loaded);
  const items = useProfile((s) => s.items);
  const error = useProfile((s) => s.error);
  const userId = useAuth((s) => s.user?.id ?? null);
  const [slow, setSlow] = useState(false);

  // If startup takes too long, offer a way forward instead of spinning forever.
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 10000);
    return () => clearTimeout(t);
  }, []);

  if (!isConfigured) {
    return (
      <Screen>
        <Card>
          <Text style={font.title}>One quick setup step</Text>
          <Text style={[font.body, { marginTop: space.sm }]}>{configWarnings().join('\n')}</Text>
          <Text style={[font.body, { marginTop: space.sm }]}>
            Open SETUP.md in the project folder and follow Step 2. It takes about 5 minutes.
          </Text>
        </Card>
      </Screen>
    );
  }

  if (status === 'signedOut') return <Redirect href="/login" />;

  if (status === 'signedIn' && loaded) {
    const missing = MANDATORY_IDS.some((id) => !isAnswered(items, id));
    return <Redirect href={missing ? '/onboarding' : '/(app)'} />;
  }

  if (status === 'signedIn' && error) {
    return (
      <Screen>
        <Card>
          <Text style={font.title}>Couldn't load your profile</Text>
          <Text style={[font.body, { marginTop: space.sm }]}>{error}</Text>
          <Button title="Try again" onPress={() => userId && useProfile.getState().load(userId)} style={{ marginTop: space.md }} />
        </Card>
      </Screen>
    );
  }

  return (
    <View style={styles.splash}>
      {slow ? (
        <Card style={{ width: '100%', maxWidth: 420 }}>
          <Text style={font.title}>This is taking a little longer</Text>
          <Text style={[font.body, { marginTop: space.sm }]}>
            Your connection may be slow. You can try again, or go straight to sign-in.
          </Text>
          <View style={{ gap: space.sm, marginTop: space.md }}>
            <Button
              title="Try again"
              variant="secondary"
              onPress={() => (Platform.OS === 'web' ? window.location.reload() : router.replace('/'))}
            />
            <Button title="Go to sign-in" onPress={() => router.replace('/login')} />
          </View>
        </Card>
      ) : (
        <Text style={[font.label, { color: colors.muted }]}>Loading your pilot…</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, padding: space.lg },
});
