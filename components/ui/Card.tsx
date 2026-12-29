import { ReactNode } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { colors, radius, shadow, space } from '@/lib/theme';

export function Card({
  children,
  onPress,
  style,
  delay = 0,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  delay?: number;
}) {
  const body = <View style={[styles.card, style]}>{children}</View>;
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(380)} layout={LinearTransition}>
      {onPress ? (
        <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
          {body}
        </Pressable>
      ) : (
        body
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    ...shadow,
  },
});
