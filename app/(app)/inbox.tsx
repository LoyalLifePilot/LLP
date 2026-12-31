import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import * as Speech from 'expo-speech';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/modules/auth';
import { useInbox, unreadCount } from '@/modules/agent';
import { colors, font, radius, space } from '@/lib/theme';

const KIND_LABEL: Record<string, string> = { info: 'Update', question: 'Question', blocker: 'Needs you', done: 'Done' };

/** Messages from the builder agent. Tap a message to hear it read aloud. */
export default function Inbox() {
  const userId = useAuth((s) => s.user?.id ?? null);
  const { messages, error, notice, load, read } = useInbox();

  useEffect(() => {
    if (userId) load(userId);
  }, [userId]);

  const unread = messages.filter((m) => !m.read_at).map((m) => m.id);

  return (
    <Screen>
      <Animated.View entering={FadeIn.duration(300)}>
        <Text style={font.label}>Inbox</Text>
        <Text style={font.display}>Messages</Text>
        <Text style={font.body}>
          {unreadCount(messages) ? `${unreadCount(messages)} unread` : 'You are all caught up.'}
        </Text>
      </Animated.View>

      {unread.length ? <Button title="Mark all as read" variant="secondary" onPress={() => read(unread)} /> : null}

      {messages.length === 0 ? (
        <Card delay={80}>
          <Text style={font.body}>No messages yet. When your builder agent needs you, it will show up here and send you a notification.</Text>
        </Card>
      ) : null}

      {messages.map((m, i) => (
        <Card key={m.id} delay={60 + i * 30}>
          <Pressable
            onPress={() => {
              Speech.stop();
              Speech.speak(m.body, { language: 'en-IN', rate: 0.95 });
              if (!m.read_at) read([m.id]);
            }}
          >
            <View style={styles.row}>
              <Text style={[styles.kind, m.needs_owner && { color: colors.danger }]}>
                {m.sender === 'app' ? 'You' : KIND_LABEL[m.kind] ?? 'Update'}
              </Text>
              {!m.read_at ? <View style={styles.dot} /> : null}
              <Text style={styles.time}>{new Date(m.created_at).toLocaleString()}</Text>
            </View>
            <Text style={[styles.body, !m.read_at && { fontWeight: '600' }]}>{m.body}</Text>
          </Pressable>
        </Card>
      ))}

      {notice ? <Card delay={40}><Text style={styles.notice}>{notice}</Text></Card> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: space.xs },
  kind: { fontSize: 12, fontWeight: '700', color: colors.accent, textTransform: 'uppercase', letterSpacing: 0.4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
  time: { marginLeft: 'auto', fontSize: 11, color: colors.muted },
  body: { fontSize: 15, lineHeight: 22, color: colors.ink },
  error: { color: colors.danger, fontSize: 14, marginTop: space.sm },
  notice: { color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
});
