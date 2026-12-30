import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ItemEditor } from '@/components/ItemEditor';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { colors, font, space } from '@/lib/theme';
import { ITEMS, SECTIONS, useProfile, completionStats, isAnswered, MANDATORY_IDS } from '@/modules/profile';
import { nextUnansweredIndex } from '@/modules/onboarding';

/**
 * Point-by-point onboarding. One question at a time, in life order, from
 * childhood to today. Required items must be answered; optional ones can be
 * skipped now and edited any time from the Profile tab.
 */
export default function Onboarding() {
  const items = useProfile((s) => s.items);
  const setItem = useProfile((s) => s.setItem);
  const [index, setIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const answered = (id: string) => isAnswered(items, id);
  const stats = useMemo(() => completionStats(items), [items]);

  useEffect(() => {
    if (index === null) {
      const first = nextUnansweredIndex(answered);
      setIndex(first === -1 ? 0 : first);
    }
  }, [items]);

  if (index === null) return null;
  const def = ITEMS[index];
  const section = SECTIONS.find((s) => s.id === def.section)!;
  const isSectionStart = index === 0 || ITEMS[index - 1].section !== def.section;

  const finishIfDone = () => {
    const missing = MANDATORY_IDS.filter((id) => !answered(id));
    if (missing.length === 0) {
      router.replace('/(app)');
      return;
    }
    const firstMissing = ITEMS.findIndex((i) => i.id === missing[0]);
    setIndex(firstMissing);
  };

  const advance = () => {
    if (index >= ITEMS.length - 1) return finishIfDone();
    setIndex(index + 1);
  };

  const save = async (value: any) => {
    setSaving(true);
    setErr(null);
    try {
      await setItem(def.id, value, 'answered');
      advance();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const skip = async () => {
    setSaving(true);
    try {
      await setItem(def.id, null, 'skipped');
      advance();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.top}>
        <View style={styles.topRow}>
          <Text style={font.label}>Step {index + 1} of {ITEMS.length}</Text>
          <Text style={font.label}>{stats.percent}% complete</Text>
        </View>
        <ProgressBar percent={((index + 1) / ITEMS.length) * 100} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {isSectionStart ? (
          <Animated.View entering={FadeIn.duration(300)} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={font.body}>{section.blurb}</Text>
          </Animated.View>
        ) : null}

        <ItemEditor
          key={def.id}
          def={def}
          value={items[def.id]?.value ?? null}
          onSave={save}
          onSkip={def.mandatory ? undefined : skip}
          saving={saving}
          submitLabel={index === ITEMS.length - 1 ? 'Finish' : 'Next'}
        />
        {err ? <Text style={styles.err}>{err}</Text> : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Back"
          variant="ghost"
          onPress={() => setIndex(Math.max(0, index - 1))}
          disabled={index === 0 || saving}
          style={{ flex: 1 }}
        />
        <Text style={styles.count}>
          {stats.mandatoryDone}/{stats.mandatoryTotal} required
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, padding: space.lg, gap: space.lg },
  top: { gap: space.sm },
  topRow: { flexDirection: 'row', justifyContent: 'space-between' },
  body: { gap: space.lg, flexGrow: 1, justifyContent: 'center', paddingBottom: space.lg },
  section: { gap: 4, marginBottom: space.sm },
  sectionTitle: { ...font.label, color: colors.gold },
  err: { color: colors.danger },
  footer: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  count: { ...font.label, color: colors.muted },
});
