import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import * as Clipboard from 'expo-clipboard';
import Markdown from 'react-native-markdown-display';
import { router } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/modules/auth';
import { useCareer, exportPdf, exportWord, type DocKind } from '@/modules/career';
import { useProfile, profileSummary, isAnswered, ITEMS } from '@/modules/profile';
import { colors, font, radius, space } from '@/lib/theme';

const CAREER_KEYS = ['full_name', 'current_role', 'career_history', 'skills', 'higher_education', 'city'];

const META: Record<DocKind, { title: string; blurb: string; make: string; redo: string }> = {
  cv: {
    title: 'Your CV',
    blurb: 'A clean, one-page-ready CV written from your profile.',
    make: 'Build my CV',
    redo: 'Rewrite CV',
  },
  linkedin: {
    title: 'Your LinkedIn profile',
    blurb: 'A headline, About section and skills, ready to paste.',
    make: 'Build my LinkedIn',
    redo: 'Rewrite LinkedIn',
  },
};

export default function Career() {
  const userId = useAuth((s) => s.user?.id ?? null);
  const items = useProfile((s) => s.items);
  const { docs, loaded, busy, error, load, create } = useCareer();
  const [copied, setCopied] = useState<DocKind | null>(null);

  useEffect(() => {
    if (userId && !loaded) load(userId);
  }, [userId, loaded]);

  // The "ask me what it needs" step: list the key details still missing.
  const missing = useMemo(
    () => ITEMS.filter((d) => CAREER_KEYS.includes(d.id) && !isAnswered(items, d.id)),
    [items]
  );

  const make = async (kind: DocKind) => {
    if (!userId) return;
    setCopied(null);
    await create(userId, kind, profileSummary(items));
  };

  const copy = async (kind: DocKind) => {
    const doc = docs[kind];
    if (!doc) return;
    await Clipboard.setStringAsync(doc.content);
    setCopied(kind);
  };

  return (
    <Screen>
      <Animated.View entering={FadeIn.duration(400)}>
        <Text style={font.label}>Career studio</Text>
        <Text style={font.display}>Your next step</Text>
        <Text style={[font.body, { marginTop: 4 }]}>I write from your profile, so you only tap once.</Text>
      </Animated.View>

      {missing.length > 0 ? (
        <Card delay={80} style={styles.gapCard}>
          <Text style={font.title}>A few details would make these stronger</Text>
          <Text style={font.body}>Add what's missing. You can still create drafts now.</Text>
          <View style={styles.chips}>
            {missing.map((d) => (
              <Pressable key={d.id} onPress={() => router.push('/(app)/profile')} style={styles.gapChip}>
                <Text style={styles.gapText}>{d.title}</Text>
              </Pressable>
            ))}
          </View>
        </Card>
      ) : null}

      {(['cv', 'linkedin'] as DocKind[]).map((kind, i) => {
        const doc = docs[kind];
        const isBusy = busy === kind;
        return (
          <Card key={kind} delay={140 + i * 60}>
            <Text style={font.title}>{META[kind].title}</Text>
            <Text style={font.body}>{META[kind].blurb}</Text>

            {doc ? (
              <Animated.View entering={FadeIn.duration(300)} style={styles.doc}>
                <Markdown style={mdStyles}>{doc.content}</Markdown>
              </Animated.View>
            ) : null}

            <View style={styles.actions}>
              <Button
                title={isBusy ? 'Writing…' : doc ? META[kind].redo : META[kind].make}
                onPress={() => make(kind)}
                loading={isBusy}
                disabled={busy !== null}
                style={{ flex: 1 }}
              />
              {doc ? (
                <Button
                  title={copied === kind ? 'Copied ✓' : 'Copy'}
                  variant="secondary"
                  onPress={() => copy(kind)}
                  style={{ flex: 0.6 }}
                />
              ) : null}
            </View>
            {doc && kind === 'cv' ? (
              <View style={styles.actions}>
                <Button title="Save as PDF" variant="secondary" onPress={() => exportPdf(META.cv.title, doc.content).catch((e) => useCareer.setState({ error: (e as Error).message }))} style={{ flex: 1 }} />
                <Button title="Save as Word" variant="secondary" onPress={() => exportWord('My CV', doc.content).catch((e) => useCareer.setState({ error: (e as Error).message }))} style={{ flex: 1 }} />
              </View>
            ) : null}
            {doc ? <Text style={styles.stamp}>Updated {new Date(doc.updatedAt).toLocaleString()}</Text> : null}
          </Card>
        );
      })}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </Screen>
  );
}

const mdStyles = {
  body: { fontSize: 14, lineHeight: 21, color: colors.ink },
  heading1: { fontSize: 20, fontWeight: '700' as const, color: colors.accent, marginTop: space.md, marginBottom: space.xs },
  heading2: { fontSize: 16, fontWeight: '700' as const, color: colors.accent, marginTop: space.md, marginBottom: space.xs },
  heading3: { fontSize: 15, fontWeight: '600' as const, color: colors.ink, marginTop: space.sm, marginBottom: 2 },
  strong: { fontWeight: '700' as const },
  bullet_list_icon: { color: colors.accent, fontSize: 14 },
  hr: { backgroundColor: colors.line, height: StyleSheet.hairlineWidth, marginVertical: space.md },
  paragraph: { marginTop: 0, marginBottom: space.sm },
};

const styles = StyleSheet.create({
  gapCard: { backgroundColor: colors.goldSoft, gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xs },
  gapChip: { backgroundColor: colors.surface, paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius.pill },
  gapText: { color: colors.gold, fontWeight: '600', fontSize: 13 },
  doc: { backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, padding: space.md, marginTop: space.sm },
  docText: { fontSize: 14, lineHeight: 21, color: colors.ink },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.md },
  stamp: { fontSize: 12, color: colors.muted, marginTop: space.sm },
  error: { color: colors.danger, fontSize: 14 },
});
