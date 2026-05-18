import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { Heading } from './Heading';
import { useTheme } from '@/hooks/useTheme';

interface Segment {
  label: string;
  value: number;
  color: string;
}

interface Props {
  data: Segment[];
  size?: number;
  stroke?: number;
}

export function DonutChart({ data, size = 180, stroke = 22 }: Props) {
  const theme = useTheme();
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;

  return (
    <View style={styles.wrap}>
      <Svg width={size} height={size}>
        <G rotation={-90} originX={size / 2} originY={size / 2}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={theme.border}
            strokeWidth={stroke}
            fill="none"
          />
          {total > 0 &&
            data.map((d, i) => {
              const fraction = d.value / total;
              const dash = fraction * circumference;
              const offset = (cumulative / total) * circumference;
              cumulative += d.value;
              return (
                <Circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={d.color}
                  strokeWidth={stroke}
                  fill="none"
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offset}
                  strokeLinecap="butt"
                />
              );
            })}
        </G>
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <Heading size="large">{total}</Heading>
        <Heading size="caption" dim>
          sessions
        </Heading>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  center: { position: 'absolute', alignItems: 'center' },
});
