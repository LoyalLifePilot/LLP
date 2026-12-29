import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { isConfigured, configWarnings } from '@/lib/config';
import { useAuth } from '@/modules/auth';
import { useProfile, MANDATORY_IDS, isAnswered } from '@/modules/profile';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { colors, font, space } from '@/lib/theme';

/** Decides where the user should be: setup, login, onboarding, or the app. */
export default function Gate() {
  const status = useAuth((s) => s.status);
  const loaded = useProfile((s) => s.loaded);
  const items = useProfile((s) => s.items);
  const error = useProfile((s) => s.error);

  if (!isConfigured) {
    return (
      <Screen>
        <Card>
          <Text style={font.title}>One quick setup step</Text>
          <Text style={[font.body, { marginTop: space.sm }]}>
            {configWarnings().join('\n')}
          </Text>
          <Text style={[font.body, { marginTop: space.sm }]}>
            Open SETUP.md in the project folder and follow Step 2. It takes about 5 minutes.
          </Text>
        </Card>
      </Screen>
    );
  }
  if (status === 'loading') return <Splash />;
  if (status === 'signedOut') return <Redirect href="/login" />;
  if (!loaded) {
    if (error) {
      return (
        <Screen>
          <Card>
            <Text style={font.title}>Couldn't load your profile</Text>
            <Text style={[font.body, { marginTop: space.sm }]}>{error}</Text>
          </Card>
        </Screen>
      );
    }
    return <Splash />;
  }
  const missing = MANDATORY_IDS.some((id) => !isAnswered(items, id));
  if (missing) return <Redirect href="/onboarding" />;
  return <Redirect href="/(app)" />;
}

function Splash() {
  return (
    <View style={styles.splash}>
      <ActivityIndicator color={colors.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
});
