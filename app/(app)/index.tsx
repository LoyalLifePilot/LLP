import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { colors, font, radius, space } from '@/lib/theme';
import { useAuth } from '@/modules/auth';
import { useProfile, SECTIONS, ITEMS, completionStats, isAnswered } from '@/modules/profile';
import { useInbox, unreadCount } from '@/modules/agent';
import { useUpdates } from '@/modules/updates';
import { Linking } from 'react-native';
import { useEffect, useMemo } from 'react';

/** Dashboard: at-a-glance profile health and quick access to every area. */
export default function Dashboard() {
  const user = useAuth((s) => s.user);
  const items = useProfile((s) => s.items);
  const stats = useMemo(() => completionStats(items), [items]);
  const messages = useInbox((s) => s.messages);
  const unread = unreadCount(messages);
  const update = useUpdates((s) => s.update);
  const checkUpdate = useUpdates((s) => s.check);
  useEffect(() => {
    checkUpdate();
  }, []);
  const firstName = (items.preferred_name?.value as string) || (items.full_name?.value as string) || user?.user_metadata?.full_name || 'there';
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <Screen>
      <Animated.View entering={FadeIn.duration(400)}>
        <Text style={font.label}>{greet}</Text>
        <Text style={font.display}>{String(firstName).split(' ')[0]}</Text>
      </Animated.View>

      {update ? (
        <Pressable onPress={() => Linking.openURL(update.apkPage)} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
          <Card delay={40}>
            <Text style={font.title}>Update {update.version} is ready</Text>
            <Text style={font.body}>{update.notes ?? 'A newer version of LLP is available.'} Tap to download and install.</Text>
          </Card>
        </Pressable>
      ) : null}

      <Pressable onPress={() => router.push('/(app)/inbox')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
        <Card delay={60}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={font.title}>Agent inbox</Text>
              <Text style={font.body}>{unread ? `${unread} new message${unread > 1 ? 's' : ''} from your agent` : 'No new messages from your agent.'}</Text>
            </View>
            {unread ? <Text style={styles.badge}>{unread}</Text> : null}
          </View>
        </Card>
      </Pressable>

      <Card delay={80}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={font.title}>Your profile</Text>
            <Text style={font.body}>
              {stats.complete ? 'All required details are in. Your advisor knows you well.' : `${stats.mandatoryDone} of ${stats.mandatoryTotal} required details done.`}
            </Text>
          </View>
          <Text style={styles.big}>{stats.percent}%</Text>
        </View>
        <View style={{ height: space.md }} />
        <ProgressBar percent={stats.percent} />
      </Card>

      <Card delay={140} style={styles.advisorCard}>
        <Text style={[font.title, { color: colors.white }]}>Ask your advisor</Text>
        <Text style={[font.body, { color: 'rgba(255,255,255,0.8)' }]}>
          Plan your week, think through a decision, or just talk it out. It already knows your story.
        </Text>
        <Button title="Open advisor" variant="secondary" onPress={() => router.push('/(app)/advisor')} style={{ marginTop: space.sm }} />
      </Card>

      <Text style={[font.label, { marginTop: space.sm }]}>Your life areas</Text>
      <View style={styles.grid}>
        {SECTIONS.map((sec, i) => {
          const defs = ITEMS.filter((d) => d.section === sec.id);
          const done = defs.filter((d) => isAnswered(items, d.id)).length;
          const required = defs.filter((d) => d.mandatory);
          const requiredMissing = required.some((d) => !isAnswered(items, d.id));
          return (
            <Animated.View key={sec.id} entering={FadeIn.delay(i * 30).duration(300)} style={styles.tile}>
              <Pressable
                onPress={() => router.push({ pathname: '/(app)/profile', params: { section: sec.id } })}
                style={({ pressed }) => [styles.tileInner, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }]}
              >
                <View style={styles.tileTop}>
                  <View style={[styles.dot, { backgroundColor: requiredMissing ? colors.gold : colors.accent }]} />
                  <Text style={styles.tileCount}>{done}/{defs.length}</Text>
                </View>
                <Text style={styles.tileTitle}>{sec.title}</Text>
                <Text style={styles.tileBlurb} numberOfLines={2}>{sec.blurb}</Text>
              </Pressable>
            </Animated.View>
          );
        })}
      </View>

      <Card delay={200}>
        <Text style={font.title}>Coming next</Text>
        <Text style={font.body}>
          Drafting emails, scheduling events, filling documents and sheets, reminders and live web answers will appear here as they arrive.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: { backgroundColor: colors.danger, color: colors.white, fontWeight: '700', minWidth: 28, textAlign: 'center', paddingVertical: 4, paddingHorizontal: 9, borderRadius: radius.pill, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  big: { fontSize: 28, fontWeight: '700', color: colors.accent, letterSpacing: -0.5 },
  advisorCard: { backgroundColor: colors.accent, borderColor: colors.accent },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: { width: '48%', flexGrow: 1 },
  tileInner: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    minHeight: 120,
    gap: 6,
  },
  tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  tileCount: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  tileTitle: { color: colors.ink, fontSize: 15, fontWeight: '600', marginTop: 6 },
  tileBlurb: { color: colors.muted, fontSize: 13, lineHeight: 18 },
});
