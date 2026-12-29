import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ItemEditor } from '@/components/ItemEditor';
import { colors, font, radius, space } from '@/lib/theme';
import { useAuth, signOut } from '@/modules/auth';
import { useProfile, SECTIONS, ITEMS, isAnswered, type ItemDef } from '@/modules/profile';

/** Profile: every item is viewable and editable at any time. */
export default function Profile() {
  const { section } = useLocalSearchParams<{ section?: string }>();
  const items = useProfile((s) => s.items);
  const setItem = useProfile((s) => s.setItem);
  const [editing, setEditing] = useState<ItemDef | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(section ?? SECTIONS[0].id);

  useEffect(() => {
    if (section) setOpen(section);
  }, [section]);

  const grouped = useMemo(() => SECTIONS.map((s) => ({ s, defs: ITEMS.filter((d) => d.section === s.id) })), []);

  const save = async (value: any) => {
    if (!editing) return;
    setSaving(true);
    setErr(null);
    try {
      await setItem(editing.id, value, 'answered');
      setEditing(null);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const skip = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await setItem(editing.id, null, 'skipped');
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <Animated.View entering={FadeIn.duration(300)}>
        <Text style={font.label}>Your profile</Text>
        <Text style={font.display}>Everything about you</Text>
        <Text style={[font.body, { marginTop: 4 }]}>Tap any item to add or change it. Changes save instantly.</Text>
      </Animated.View>

      {grouped.map(({ s, defs }, i) => {
        const isOpen = open === s.id;
        const done = defs.filter((d) => isAnswered(items, d.id)).length;
        return (
          <Card key={s.id} delay={i * 40} style={{ padding: 0, overflow: 'hidden' }}>
            <Pressable onPress={() => setOpen(isOpen ? null : s.id)} style={styles.sectionHead}>
              <View style={{ flex: 1 }}>
                <Text style={font.title}>{s.title}</Text>
                <Text style={styles.count}>{done} of {defs.length} filled</Text>
              </View>
              <Text style={styles.chev}>{isOpen ? '−' : '+'}</Text>
            </Pressable>
            {isOpen ? (
              <Animated.View entering={FadeIn.duration(220)} style={styles.items}>
                {defs.map((d) => {
                  const v = items[d.id]?.value;
                  const has = isAnswered(items, d.id);
                  return (
                    <Pressable key={d.id} onPress={() => setEditing(d)} style={styles.item}>
                      <View style={{ flex: 1, gap: 2 }}>
                        <View style={styles.itemTop}>
                          <Text style={styles.itemTitle}>{d.title}</Text>
                          {d.mandatory ? <Text style={[styles.tag, { color: colors.accent }]}>Required</Text> : <Text style={[styles.tag, { color: colors.gold }]}>Optional</Text>}
                          {d.sensitive ? <Text style={styles.tag}>🔒</Text> : null}
                        </View>
                        <Text style={[styles.itemValue, !has && { color: colors.muted, fontStyle: 'italic' }]} numberOfLines={2}>
                          {has ? (Array.isArray(v) ? v.join(', ') : String(v)) : 'Not added yet'}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </Animated.View>
            ) : null}
          </Card>
        );
      })}

      <Button title="Sign out" variant="secondary" onPress={() => signOut()} style={{ marginTop: space.md }} />

      <Modal visible={!!editing} animationType="none" transparent onRequestClose={() => setEditing(null)}>
        <Pressable style={styles.backdrop} onPress={() => setEditing(null)} />
        {editing ? (
          <Animated.View entering={SlideInDown.duration(280)} style={styles.sheet}>
            <SafeAreaView edges={['bottom']}>
              <View style={styles.handle} />
              <ItemEditor
                def={editing}
                value={items[editing.id]?.value ?? null}
                onSave={save}
                onSkip={editing.mandatory ? undefined : skip}
                saving={saving}
                submitLabel="Save changes"
              />
              {err ? <Text style={{ color: colors.danger, marginTop: 8 }}>{err}</Text> : null}
            </SafeAreaView>
          </Animated.View>
        ) : null}
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionHead: { flexDirection: 'row', alignItems: 'center', padding: space.lg, gap: space.md },
  count: { color: colors.muted, fontSize: 13, marginTop: 2 },
  chev: { fontSize: 24, color: colors.muted, width: 24, textAlign: 'center' },
  items: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  item: { paddingHorizontal: space.lg, paddingVertical: space.md, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  itemTop: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  itemTitle: { color: colors.ink, fontWeight: '600', fontSize: 15 },
  tag: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3, textTransform: 'uppercase', color: colors.muted },
  itemValue: { color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
  backdrop: { flex: 1, backgroundColor: 'rgba(21,23,28,0.35)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: space.lg,
    paddingTop: space.sm,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginBottom: space.md },
});
