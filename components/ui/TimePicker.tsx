import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { colors, font, radius, space } from '@/lib/theme';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

const pad = (n: number) => String(n).padStart(2, '0');

export function parseTime(v: string | null | undefined): { h: number; m: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(v ?? '');
  if (!match) return null;
  return { h: +match[1], m: +match[2] };
}

/** Tap-to-pick time: hour row + minute row. No typing. */
export function TimePicker({ value, onChange, label }: { value: string | null; onChange: (v: string) => void; label?: string }) {
  const t = parseTime(value);
  const h = t?.h ?? null;
  const m = t?.m ?? null;

  return (
    <View style={styles.box}>
      {label ? <Text style={font.label}>{label}</Text> : null}
      <View style={styles.display}>
        <Text style={styles.displayText}>{value ?? '--:--'}</Text>
      </View>
      <Text style={styles.sub}>Hour</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {HOURS.map((x) => (
          <Chip key={x} label={pad(x)} selected={h === x} onPress={() => onChange(`${pad(x)}:${pad(m ?? 0)}`)} />
        ))}
      </ScrollView>
      <Text style={styles.sub}>Minutes</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {MINUTES.map((x) => (
          <Chip key={x} label={pad(x)} selected={m === x} onPress={() => onChange(`${pad(h ?? 9)}:${pad(x)}`)} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surface, borderRadius: radius.md, padding: space.md, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, gap: space.sm },
  display: { alignSelf: 'center', backgroundColor: colors.accentSoft, borderRadius: radius.pill, paddingVertical: 6, paddingHorizontal: 18 },
  displayText: { fontSize: 22, fontWeight: '700', color: colors.accent, letterSpacing: 1 },
  sub: { fontSize: 12, fontWeight: '600', color: colors.muted, marginTop: space.xs },
  row: { gap: space.sm, paddingVertical: 2 },
});
