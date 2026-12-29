import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { signInWithGoogle } from '@/modules/auth';
import { colors, font, space } from '@/lib/theme';

export default function Login() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (e) {
      setError((e as Error).message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.hero}>
        <Animated.View entering={FadeInDown.duration(600)} style={styles.mark}>
          <Text style={styles.markText}>LLP</Text>
        </Animated.View>
        <Animated.Text entering={FadeInDown.delay(120).duration(600)} style={[font.display, styles.center]}>
          Your loyal life pilot.
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(220).duration(600)} style={[font.body, styles.center]}>
          One calm place for your work, your plans and your people. It learns your story once, then quietly helps with the rest.
        </Animated.Text>
      </View>

      <Animated.View entering={FadeInDown.delay(320).duration(600)} style={styles.bottom}>
        <Button title="Continue with Gmail" onPress={go} loading={busy} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Text style={styles.fine}>
          We only use Google to sign you in and to reach Gmail, Calendar, Docs, Sheets and Drive when you ask. Your private details are encrypted on your device.
        </Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, padding: space.lg, justifyContent: 'space-between' },
  hero: { flex: 1, justifyContent: 'center', gap: space.md, paddingHorizontal: space.sm },
  mark: {
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.lg,
  },
  markText: { color: colors.white, fontSize: 22, fontWeight: '700', letterSpacing: 1 },
  center: { textAlign: 'center' },
  bottom: { gap: space.md, paddingBottom: space.md },
  error: { color: colors.danger, textAlign: 'center' },
  fine: { color: colors.muted, fontSize: 12, textAlign: 'center', lineHeight: 17 },
});
