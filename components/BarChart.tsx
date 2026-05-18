import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Heading } from './Heading';
import { useTheme } from '@/hooks/useTheme';

interface Bar {
  label: string;
  value: number;
}

interface Props {
  data: Bar[];
  height?: number;
  formatValue?: (v: number) => string;
}

export function BarChart({ data, height = 160, formatValue }: Props) {
  const theme = useTheme();
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <View>
      <View style={[styles.chart, { height }]}>
        {data.map((d) => {
          const h = Math.max(2, (d.value / max) * (height - 24));
          return (
            <View key={d.label} style={styles.col}>
              <View style={styles.barWrap}>
                <View
                  style={[
                    styles.bar,
                    { backgroundColor: theme.accent, height: h, opacity: d.value === 0 ? 0.15 : 1 },
                  ]}
                />
              </View>
              <Heading size="caption" dim style={{ marginTop: 4 }}>
                {d.label}
              </Heading>
            </View>
          );
        })}
      </View>
      {formatValue && (
        <Heading size="caption" dim style={{ marginTop: 6, textAlign: 'right' }}>
          Max: {formatValue(max)}
        </Heading>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  col: { flex: 1, alignItems: 'center' },
  barWrap: { flex: 1, justifyContent: 'flex-end' },
  bar: { width: '70%', borderRadius: 6, minHeight: 2 },
});
