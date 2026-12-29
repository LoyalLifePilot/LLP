import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View, Pressable, ActivityIndicator } from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/modules/auth';
import { useAdvisor, type ChatMessage } from '@/modules/advisor';
import { useProfile, profileSummary } from '@/modules/profile';
import { colors, font, radius, space } from '@/lib/theme';

const SUGGESTIONS = ['Help me plan my week', 'What should I focus on today?', 'Draft a short thank-you note', 'Give me a motivating nudge'];

export default function Advisor() {
  const userId = useAuth((s) => s.user?.id ?? null);
  const { messages, sending, error, loaded, load, send } = useAdvisor();
  const items = useProfile((s) => s.items);
  const [text, setText] = useState('');
  const listRef = useRef<FlatList<ChatMessage>>(null);

  useEffect(() => {
    if (userId && !loaded) load(userId);
  }, [userId, loaded]);

  const submit = (t?: string) => {
    const value = (t ?? text).trim();
    if (!value || !userId) return;
    setText('');
    send(userId, value, profileSummary(items));
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={font.title}>Advisor</Text>
        <Text style={styles.sub}>Knows your profile · private</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            loaded ? (
              <Animated.View entering={FadeIn.duration(400)} style={styles.empty}>
                <Text style={font.title}>What's on your mind?</Text>
                <Text style={font.body}>Ask anything. I will answer with your story in mind.</Text>
                <View style={styles.suggest}>
                  {SUGGESTIONS.map((s) => (
                    <Pressable key={s} onPress={() => submit(s)} style={styles.suggestChip}>
                      <Text style={styles.suggestText}>{s}</Text>
                    </Pressable>
                  ))}
                </View>
              </Animated.View>
            ) : (
              <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
            )
          }
          renderItem={({ item }) => <Bubble message={item} />}
          ListFooterComponent={sending ? <Typing /> : undefined}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.inputBar}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Message your advisor"
            placeholderTextColor={colors.muted}
            style={styles.input}
            multiline
            onSubmitEditing={() => submit()}
          />
          <Pressable
            onPress={() => submit()}
            disabled={!text.trim() || sending}
            style={[styles.send, (!text.trim() || sending) && { opacity: 0.4 }]}
            accessibilityRole="button"
          >
            <Text style={styles.sendText}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  const mine = message.role === 'user';
  return (
    <Animated.View entering={FadeInDown.duration(260)} style={[styles.row, mine && { justifyContent: 'flex-end' }]}>
      <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
        <Text style={[styles.bubbleText, mine && { color: colors.white }]}>{message.content}</Text>
      </View>
    </Animated.View>
  );
}

function Typing() {
  return (
    <Animated.View entering={FadeIn} style={styles.row}>
      <View style={[styles.bubble, styles.theirs]}>
        <Text style={styles.bubbleText}>Thinking…</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.sm, gap: 2 },
  sub: { color: colors.muted, fontSize: 13 },
  list: { padding: space.lg, gap: space.sm, flexGrow: 1 },
  row: { flexDirection: 'row' },
  bubble: { maxWidth: '82%', paddingVertical: 12, paddingHorizontal: 16, borderRadius: radius.md },
  mine: { backgroundColor: colors.accent, borderBottomRightRadius: 4 },
  theirs: { backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 16, lineHeight: 23, color: colors.ink },
  empty: { gap: space.md, marginTop: space.xl },
  suggest: { gap: space.sm, marginTop: space.sm },
  suggestChip: { alignSelf: 'flex-start', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill, paddingVertical: 10, paddingHorizontal: 16 },
  suggestText: { color: colors.inkSoft, fontSize: 15 },
  error: { color: colors.danger, paddingHorizontal: space.lg },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm, padding: space.md, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line, backgroundColor: colors.surface },
  input: { flex: 1, maxHeight: 120, backgroundColor: colors.bg, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16, color: colors.ink },
  send: { backgroundColor: colors.accent, borderRadius: radius.pill, paddingVertical: 12, paddingHorizontal: 18 },
  sendText: { color: colors.white, fontWeight: '600' },
});
