import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { colors, radius, space } from '@/lib/theme';

const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const pad = (n: number) => String(n).padStart(2, '0');
const toStr = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

export function parseDate(v: string | null | undefined): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v ?? '');
  if (!match) return null;
  return { y: +match[1], m: +match[2] - 1, d: +match[3] };
}

export function prettyDate(v: string | null | undefined): string {
  const p = parseDate(v);
  if (!p) return '';
  return `${p.d} ${MONTHS[p.m]} ${p.y}`;
}

/** Monday-first grid for one month. null = empty cell. */
function buildCells(y: number, m: number): (number | null)[] {
  const first = new Date(y, m, 1);
  const offset = (first.getDay() + 6) % 7;
  const count = new Date(y, m + 1, 0).getDate();
  const cells: (number | null)[] = Array(offset).fill(null);
  for (let d = 1; d <= count; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/**
 * Tap-to-pick calendar. Users never type a date. Tap the month name to jump
 * to any year quickly (useful for birth dates).
 */
export function CalendarPicker({
  value,
  onChange,
  minYear = 1930,
  maxDate = new Date(),
}: {
  value: string | null;
  onChange: (v: string) => void;
  minYear?: number;
  maxDate?: Date;
}) {
  const sel = parseDate(value);
  const [view, setView] = useState<{ y: number; m: number }>(() =>
    sel ? { y: sel.y, m: sel.m } : { y: maxDate.getFullYear() - 25, m: 0 }
  );
  const [yearMode, setYearMode] = useState(false);
  const cells = useMemo(() => buildCells(view.y, view.m), [view.y, view.m]);
  const maxY = maxDate.getFullYear();
  const maxM = maxDate.getMonth();
  const maxD = maxDate.getDate();

  const shift = (delta: number) =>
    setView((v) => {
      let m = v.m + delta;
      let y = v.y;
      if (m < 0) { m = 11; y -= 1; }
      if (m > 11) { m = 0; y += 1; }
      return { y, m };
    });

  const canNext = view.y < maxY || (view.y === maxY && view.m < maxM);
  const canPrev = view.y > minYear;
  const isFuture = (d: number) => {
    const s = toStr(view.y, view.m, d);
    return s > toStr(maxY, maxM, maxD);
  };

  if (yearMode) {
    const years: number[] = [];
    for (let y = maxY; y >= minYear; y--) years.push(y);
    return (
      <View style={styles.box}>
        <Text style={styles.heading}>Choose a year</Text>
        <ScrollView style={{ maxHeight: 260 }} contentContainerStyle={styles.yearGrid}>
          {years.map((y) => (
            <Pressable
              key={y}
              onPress={() => {
                setView((v) => ({ y, m: v.m }));
                setYearMode(false);
              }}
              style={[styles.yearChip, y === view.y && styles.yearOn]}
            >
              <Text style={[styles.yearText, y === view.y && { color: colors.white }]}>{y}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    );
  }

  return (
    <Animated.View entering={FadeIn.duration(220)} style={styles.box}>
      <View style={styles.header}>
        <Pressable onPress={() => canPrev && shift(-1)} disabled={!canPrev} style={styles.nav} accessibilityLabel="Previous month">
          <Text style={[styles.navText, !canPrev && styles.dim]}>‹</Text>
        </Pressable>
        <Pressable onPress={() => setYearMode(true)} style={styles.titleBtn} accessibilityLabel="Choose year">
          <Text style={styles.title}>{MONTHS[view.m]} {view.y}</Text>
          <Text style={styles.titleHint}>tap for year</Text>
        </Pressable>
        <Pressable onPress={() => canNext && shift(1)} disabled={!canNext} style={styles.nav} accessibilityLabel="Next month">
          <Text style={[styles.navText, !canNext && styles.dim]}>›</Text>
        </Pressable>
      </View>

      <View style={styles.weekRow}>
        {WEEK.map((w) => (
          <Text key={w} style={styles.weekDay}>{w}</Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((d, i) => {
          if (d === null) return <View key={`e${i}`} style={styles.cell} />;
          const s = toStr(view.y, view.m, d);
          const selected = s === value;
          const future = isFuture(d);
          return (
            <Pressable
              key={s}
              disabled={future}
              onPress={() => onChange(s)}
              style={[styles.cell, selected && styles.cellOn]}
              accessibilityRole="button"
              accessibilityLabel={s}
            >
              <Text style={[styles.cellText, selected && { color: colors.white, fontWeight: '700' }, future && { color: colors.line }]}>
                {d}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surface, borderRadius: radius.md, padding: space.md, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, gap: space.sm },
  heading: { fontSize: 15, fontWeight: '600', color: colors.ink },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nav: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  navText: { fontSize: 24, color: colors.accent, marginTop: -2 },
  dim: { color: colors.line },
  titleBtn: { alignItems: 'center', flex: 1 },
  title: { fontSize: 16, fontWeight: '600', color: colors.ink },
  titleHint: { fontSize: 11, color: colors.muted, marginTop: 2 },
  weekRow: { flexDirection: 'row' },
  weekDay: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600', color: colors.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.2857%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  cellOn: { backgroundColor: colors.accent },
  cellText: { fontSize: 15, color: colors.ink },
  yearGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingVertical: space.xs },
  yearChip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.bg },
  yearOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  yearText: { fontSize: 14, color: colors.inkSoft, fontWeight: '500' },
});
