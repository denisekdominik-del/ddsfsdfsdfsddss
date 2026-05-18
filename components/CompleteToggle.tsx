import React, { useEffect } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  done: boolean;
  onToggle: () => void;
  size?: number;
}

export function CompleteToggle({ done, onToggle, size = 28 }: Props) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  const fillProgress = useSharedValue(done ? 1 : 0);

  useEffect(() => {
    fillProgress.value = withTiming(done ? 1 : 0, { duration: 220 });
  }, [done, fillProgress]);

  const boxStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor: fillProgress.value > 0.5 ? theme.success : 'transparent',
    borderColor: fillProgress.value > 0.5 ? theme.success : theme.borderStrong,
  }));

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    scale.value = withSequence(
      withSpring(0.85, { damping: 12, stiffness: 320 }),
      withSpring(1.1, { damping: 10, stiffness: 280 }),
      withSpring(1, { damping: 14, stiffness: 260 }),
    );
    onToggle();
  };

  return (
    <Pressable onPress={handlePress}>
      <Animated.View style={[styles.box, { width: size, height: size, borderRadius: size / 4 }, boxStyle]}>
        {done && (
          <View style={styles.checkWrap}>
            <Svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
              <Path
                d="M5 13l4 4L19 7"
                stroke="#FFFFFF"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </Svg>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkWrap: { alignItems: 'center', justifyContent: 'center' },
});
