import React, { useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
} from 'date-fns';
import { Heading } from './Heading';
import { useTheme } from '@/hooks/useTheme';
import { useTrainingStore } from '@/hooks/useTrainingStore';
import type { TrainingSession } from '@/types';

interface Props {
  month: Date;
  selected: Date;
  onSelect: (d: Date) => void;
}

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function CalendarGrid({ month, selected, onSelect }: Props) {
  const theme = useTheme();
  const { state } = useTrainingStore();

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [month]);

  const sessionsByDate = useMemo(() => {
    const map = new Map<string, TrainingSession[]>();
    for (const s of state.sessions) {
      const arr = map.get(s.date) ?? [];
      arr.push(s);
      map.set(s.date, arr);
    }
    return map;
  }, [state.sessions]);

  return (
    <View>
      <View style={styles.header}>
        {WEEKDAY_LABELS.map((d) => (
          <Heading key={d} size="caption" dim style={styles.headerCell}>
            {d}
          </Heading>
        ))}
      </View>
      <View style={styles.grid}>
        {days.map((d) => {
          const inMonth = isSameMonth(d, month);
          const isSel = isSameDay(d, selected);
          const dateKey = format(d, 'yyyy-MM-dd');
          const dayItems = sessionsByDate.get(dateKey) ?? [];
          return (
            <Pressable
              key={dateKey}
              style={[
                styles.cell,
                isSel && { backgroundColor: theme.accent + '22', borderColor: theme.accent },
              ]}
              onPress={() => onSelect(d)}
            >
              <Heading
                size="body"
                color={
                  isSel ? theme.accent : inMonth ? theme.text : theme.textMuted
                }
                weight={isSel ? '600' : '500'}
              >
                {format(d, 'd')}
              </Heading>
              <View style={styles.dotRow}>
                {dayItems.slice(0, 3).map((s, i) => {
                  const t = state.sessionTypes.find((x) => x.id === s.typeId);
                  return (
                    <View
                      key={i}
                      style={[styles.dot, { backgroundColor: t?.color ?? theme.accent }]}
                    />
                  );
                })}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', paddingHorizontal: 4, marginBottom: 8 },
  headerCell: { flex: 1, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
  },
  dotRow: {
    flexDirection: 'row',
    marginTop: 4,
    gap: 3,
    minHeight: 6,
  },
  dot: { width: 5, height: 5, borderRadius: 3 },
});
