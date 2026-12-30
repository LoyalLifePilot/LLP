import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { TextField } from '@/components/ui/TextField';
import { CalendarPicker, prettyDate } from '@/components/ui/CalendarPicker';
import { TimePicker } from '@/components/ui/TimePicker';
import { colors, font, radius, space } from '@/lib/theme';
import type { ItemDef, ItemValue } from '@/modules/profile/types';

/** Splits "09:00 – 18:30" into its two times. */
function splitRange(v: ItemValue): [string | null, string | null] {
  if (typeof v !== 'string' || !v.includes('–')) return [null, null];
  const [a, b] = v.split('–').map((s) => s.trim());
  return [a || null, b || null];
}

/**
 * One editable profile item. Used by onboarding (one at a time) and the
 * profile editor (any item, any time). Dates and times are picked, not typed.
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
  const [date, setDate] = useState<string | null>(null);
  const [timeFrom, setTimeFrom] = useState<string | null>(null);
  const [timeTo, setTimeTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    if (def.kind === 'list') setList(Array.isArray(value) ? value : []);
    else if (def.kind === 'choice') setChoice(typeof value === 'string' ? value : null);
    else if (def.kind === 'date') setDate(typeof value === 'string' ? value : null);
    else if (def.kind === 'time') setTimeFrom(typeof value === 'string' ? value : null);
    else if (def.kind === 'timeRange') {
      const [a, b] = splitRange(value);
      setTimeFrom(a);
      setTimeTo(b);
    } else setText(typeof value === 'string' ? value : '');
  }, [def.id, value]);

  const submit = async () => {
    setError(null);
    if (def.kind === 'list') {
      const cleaned = [...list, text].map((s) => s.trim()).filter(Boolean);
      const unique = Array.from(new Set(cleaned));
      if (def.mandatory && unique.length === 0) return setError('Please add at least one entry.');
      return onSave(unique.length ? unique : null);
    }
    if (def.kind === 'choice') {
      if (def.mandatory && !choice) return setError('Please pick one option.');
      return onSave(choice);
    }
    if (def.kind === 'date') {
      if (!date) return def.mandatory ? setError('Please pick your date on the calendar.') : onSave(null);
      return onSave(date);
    }
    if (def.kind === 'time') {
      if (!timeFrom) return def.mandatory ? setError('Please choose a time.') : onSave(null);
      return onSave(timeFrom);
    }
    if (def.kind === 'timeRange') {
      if (!timeFrom || !timeTo) {
        if (def.mandatory || timeFrom || timeTo) return setError('Please choose both a start and an end time.');
        return onSave(null);
      }
      return onSave(`${timeFrom} – ${timeTo}`);
    }
    const t = text.trim();
    if (def.mandatory && !t) return setError('This one is needed so I can help you well.');
    return onSave(t || null);
  };

  const addItem = (raw: string) => {
    const v = raw.trim();
    if (!v) return;
    setList((l) => (l.includes(v) ? l : [...l, v]));
    setText('');
  };

  const pickSuggestion = (s: string) => {
    if (def.kind === 'list') addItem(s);
    else setText(s);
  };

  const shownSuggestions = (def.suggestions ?? []).filter((s) => !(def.kind === 'list' && list.includes(s)));
  const isText = def.kind === 'text' || def.kind === 'multiline';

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

      {def.kind === 'date' ? (
        <View style={{ gap: space.sm }}>
          {date ? <Text style={styles.picked}>Selected: {prettyDate(date)}</Text> : null}
          <CalendarPicker value={date} onChange={setDate} />
        </View>
      ) : null}

      {def.kind === 'time' ? <TimePicker value={timeFrom} onChange={setTimeFrom} /> : null}

      {def.kind === 'timeRange' ? (
        <View style={{ gap: space.md }}>
          <TimePicker label="Start" value={timeFrom} onChange={setTimeFrom} />
          <TimePicker label="End" value={timeTo} onChange={setTimeTo} />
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

      {isText ? (
        <TextField
          value={text}
          onChangeText={setText}
          placeholder={def.placeholder ?? 'Type here…'}
          multiline={def.kind === 'multiline'}
          error={error}
        />
      ) : null}

      {shownSuggestions.length > 0 ? (
        <View style={{ gap: space.xs }}>
          <Text style={styles.quickLabel}>Quick picks</Text>
          <View style={styles.chips}>
            {shownSuggestions.map((s) => (
              <Chip key={s} label={s} selected={isText && text === s} onPress={() => pickSuggestion(s)} />
            ))}
          </View>
        </View>
      ) : null}

      {error && !isText ? <Text style={styles.error}>{error}</Text> : null}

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
  picked: { fontSize: 15, fontWeight: '600', color: colors.accent },
  quickLabel: { fontSize: 12, fontWeight: '600', color: colors.muted, letterSpacing: 0.4, textTransform: 'uppercase' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  tag: { backgroundColor: colors.accentSoft, paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.pill },
  tagText: { color: colors.accent, fontWeight: '500' },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
});
