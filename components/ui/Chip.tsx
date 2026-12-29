import { Pressable, StyleSheet, Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { colors, radius } from '@/lib/theme';

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!selected }}>
      <Animated.View style={[styles.chip, selected && styles.on]}>
        <Text style={[styles.text, selected && styles.textOn]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  on: { backgroundColor: colors.accent, borderColor: colors.accent },
  text: { color: colors.inkSoft, fontSize: 15, fontWeight: '500' },
  textOn: { color: colors.white },
});
