import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Heading } from './Heading';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  value: number;
  onChange: (v: 1 | 2 | 3 | 4 | 5) => void;
  label?: string;
}

export function IntensitySlider({ value, onChange, label }: Props) {
  const theme = useTheme();
  return (
    <View>
      {label && (
        <Heading size="caption" dim style={{ marginBottom: 8 }}>
          {label}
        </Heading>
      )}
      <View style={styles.row}>
        {[1, 2, 3, 4, 5].map((i) => {
          const active = i <= value;
          return (
            <Pressable
              key={i}
              style={[
                styles.cell,
                {
                  backgroundColor: active ? theme.accent : theme.bgElevated,
                  borderColor: theme.border,
                },
              ]}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                onChange(i as 1 | 2 | 3 | 4 | 5);
              }}
            >
              <Heading size="h3" color={active ? '#FFFFFF' : theme.textDim}>
                {i}
              </Heading>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  cell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
});
