import { Pressable, StyleSheet, Text, ViewStyle, ActivityIndicator } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, radius } from '@/lib/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost' | 'secondary';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const palette = VARIANTS[variant];
  const off = disabled || loading;
  return (
    <AnimatedPressable
      onPressIn={() => (scale.value = withSpring(0.97, { damping: 15 }))}
      onPressOut={() => (scale.value = withSpring(1, { damping: 15 }))}
      onPress={off ? undefined : onPress}
      style={[styles.base, { backgroundColor: palette.bg, borderColor: palette.border, opacity: off ? 0.5 : 1 }, anim, style]}
      accessibilityRole="button"
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <Text style={[styles.text, { color: palette.fg }]}>{title}</Text>
      )}
    </AnimatedPressable>
  );
}

const VARIANTS = {
  primary: { bg: colors.accent, fg: colors.white, border: colors.accent },
  secondary: { bg: colors.surfaceAlt, fg: colors.ink, border: '#CFC9BA' },
  ghost: { bg: 'transparent', fg: colors.inkSoft, border: 'transparent' },
} as const;

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  text: { fontSize: 16, fontWeight: '600', letterSpacing: 0.2 },
});
