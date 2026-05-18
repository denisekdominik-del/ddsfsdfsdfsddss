import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Card } from './Card';
import { Heading } from './Heading';
import { IntensityBadge } from './IntensityBadge';
import { useTheme } from '@/hooks/useTheme';
import { useTrainingStore } from '@/hooks/useTrainingStore';
import type { TrainingSession } from '@/types';

interface Props {
  session: TrainingSession;
  onPress?: () => void;
  large?: boolean;
}

export function SessionCard({ session, onPress, large }: Props) {
  const theme = useTheme();
  const { state } = useTrainingStore();
  const type = state.sessionTypes.find((t) => t.id === session.typeId);
  const isMatch = type?.id === 'match';

  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
      <Card
        style={[
          isMatch && { borderColor: theme.accent, borderWidth: 1.5 },
          large && { paddingVertical: 28 },
        ]}
      >
        <View style={styles.row}>
          <View style={styles.left}>
            <View style={styles.typeRow}>
              <Heading size="caption" dim>
                {type?.emoji} {type?.name?.toUpperCase()}
              </Heading>
              {session.completed && (
                <View style={[styles.doneDot, { backgroundColor: theme.success }]} />
              )}
            </View>
            <Heading size={large ? 'h2' : 'h3'} style={{ marginTop: 6 }}>
              {session.name}
            </Heading>
            <Heading size="caption" dim style={{ marginTop: 8 }}>
              {session.duration > 0 ? `${session.duration} min` : 'Off day'} · {session.exercises.length} items
            </Heading>
          </View>
          <View style={styles.right}>
            <IntensityBadge value={session.intensity} />
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  left: { flex: 1 },
  right: { marginLeft: 12 },
  typeRow: { flexDirection: 'row', alignItems: 'center' },
  doneDot: { width: 8, height: 8, borderRadius: 4, marginLeft: 8 },
});
