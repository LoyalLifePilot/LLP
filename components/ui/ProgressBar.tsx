import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { colors, radius } from '@/lib/theme';

export function ProgressBar({ percent, height = 6 }: { percent: number; height?: number }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const fill = useAnimatedStyle(() => ({ width: withTiming(`${clamped}%`, { duration: 500 }) }));
  return (
    <View style={[styles.track, { height }]}>
      <Animated.View style={[styles.fill, { height }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, overflow: 'hidden', width: '100%' },
  fill: { backgroundColor: colors.accent, borderRadius: radius.pill },
});
