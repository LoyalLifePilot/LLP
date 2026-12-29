import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { TextField } from '@/components/ui/TextField';
import { colors, font, radius, space } from '@/lib/theme';
import type { ItemDef, ItemValue } from '@/modules/profile/types';

/**
 * One editable profile item. Used by onboarding (one at a time) and the
 * profile editor (any item, any time). Handles every input kind.
 */
export function ItemEditor({
  def,
  value,
  onSave,
  onSkip,
  saving,
  submitLabel = 'Save',
}: {
  def: ItemDef;
  value: ItemValue;
  onSave: (v: ItemValue) => Promise<void>;
  onSkip?: () => Promise<void>;
  saving?: boolean;
  submitLabel?: string;
}) {
  const [text, setText] = useState('');
  const [list, setList] = useState<string[]>([]);
  const [choice, setChoice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    if (def.kind === 'list') setList(Array.isArray(value) ? value : []);
    else if (def.kind === 'choice') setChoice(typeof value === 'string' ? value : null);
    else setText(typeof value === 'string' ? value : '');
  }, [def.id, value]);

  const submit = async () => {
    setError(null);
    if (def.kind === 'list') {
      const cleaned = [...list, text].map((s) => s.trim()).filter(Boolean);
      if (def.mandatory && cleaned.length === 0) return setError('Please add at least one entry.');
      return onSave(cleaned.length ? cleaned : null);
    }
    if (def.kind === 'choice') {
      if (def.mandatory && !choice) return setError('Please pick one option.');
      return onSave(choice);
    }
    const t = text.trim();
    if (def.mandatory && !t) return setError('This one is needed so I can help you well.');
    if (def.kind === 'date' && t && !/^\d{4}-\d{2}-\d{2}$/.test(t)) return setError('Use the format YYYY-MM-DD, e.g. 1990-05-21.');
    return onSave(t || null);
  };

  const addItem = (raw: string) => {
    const v = raw.trim();
    if (!v) return;
    setList((l) => [...l, v]);
    setText('');
  };

  return (
    <Animated.View entering={FadeIn.duration(260)} exiting={FadeOut.duration(150)} style={styles.wrap}>
      <View style={styles.badgeRow}>
        <Text style={[font.label, { color: def.mandatory ? colors.accent : colors.gold }]}>
          {def.mandatory ? 'Required' : 'Optional'}
        </Text>
        {def.sensitive ? <Text style={[font.label, styles.private]}>🔒 Private</Text> : null}
      </View>
      <Text style={font.title}>{def.question}</Text>
      {def.hint ? <Text style={styles.hint}>{def.hint}</Text> : null}

      {def.kind === 'choice' ? (
        <View style={styles.chips}>
          {def.options?.map((o) => (
            <Chip key={o} label={o} selected={choice === o} onPress={() => setChoice(o)} />
          ))}
        </View>
      ) : null}

      {def.kind === 'list' ? (
        <View style={{ gap: space.sm }}>
          <View style={styles.chips}>
            {list.map((item, i) => (
              <Pressable key={`${item}-${i}`} onPress={() => setList((l) => l.filter((_, j) => j !== i))}>
                <Animated.View entering={FadeIn} style={styles.tag}>
                  <Text style={styles.tagText}>{item}  ✕</Text>
                </Animated.View>
              </Pressable>
            ))}
          </View>
          <TextField
            value={text}
            onChangeText={setText}
            placeholder={def.placeholder ?? 'Add an item'}
            onSubmitEditing={() => addItem(text)}
            returnKeyType="done"
          />
          <Button title="Add" variant="secondary" onPress={() => addItem(text)} disabled={!text.trim()} />
        </View>
      ) : null}

      {def.kind === 'text' || def.kind === 'date' || def.kind === 'multiline' ? (
        <TextField
          value={text}
          onChangeText={setText}
          placeholder={def.placeholder ?? (def.kind === 'date' ? 'YYYY-MM-DD' : 'Type here…')}
          multiline={def.kind === 'multiline'}
          keyboardType={def.kind === 'date' ? 'numbers-and-punctuation' : 'default'}
          autoCorrect={def.kind !== 'date'}
          error={error}
        />
      ) : null}

      {error && def.kind !== 'text' && def.kind !== 'date' && def.kind !== 'multiline' ? (
        <Text style={styles.error}>{error}</Text>
      ) : null}

      <View style={styles.actions}>
        {!def.mandatory && onSkip ? <Button title="Skip for now" variant="ghost" onPress={onSkip} disabled={saving} style={{ flex: 1 }} /> : null}
        <Button title={submitLabel} onPress={submit} loading={saving} style={{ flex: 1.4 }} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.md },
  badgeRow: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  private: { color: colors.muted },
  hint: { ...font.body, fontSize: 14 },
  error: { color: colors.danger, fontSize: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  tag: {
    backgroundColor: colors.accentSoft,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
  },
  tagText: { color: colors.accent, fontWeight: '500' },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
});
