import React, { useState, useMemo } from 'react';
import { View, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { format, addDays, startOfWeek, parseISO } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { useTheme } from '@/hooks/useTheme';
import { useTrainingStore } from '@/hooks/useTrainingStore';

export default function ScheduleScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { state, removeSession } = useTrainingStore();
  const [weekOffset, setWeekOffset] = useState(0);

  const weekStart = useMemo(
    () => addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), weekOffset * 7),
    [weekOffset],
  );

  const days = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(weekStart, i);
      arr.push({
        date: d,
        dateStr: format(d, 'yyyy-MM-dd'),
        sessions: state.sessions.filter((s) => s.date === format(d, 'yyyy-MM-dd')),
      });
    }
    return arr;
  }, [weekStart, state.sessions]);

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View>
          <Heading size="caption" dim>
            WEEK
          </Heading>
          <Heading size="h1" style={{ marginTop: 4 }}>
            {format(weekStart, 'MMM d')}
          </Heading>
        </View>
        <View style={styles.weekNav}>
          <Pressable
            onPress={() => setWeekOffset((w) => w - 1)}
            style={[styles.navBtn, { backgroundColor: theme.bgElevated }]}
          >
            <Ionicons name="chevron-back" size={20} color={theme.text} />
          </Pressable>
          <Pressable
            onPress={() => setWeekOffset(0)}
            style={[styles.navBtn, { backgroundColor: theme.bgElevated, paddingHorizontal: 14 }]}
          >
            <Heading size="caption">Today</Heading>
          </Pressable>
          <Pressable
            onPress={() => setWeekOffset((w) => w + 1)}
            style={[styles.navBtn, { backgroundColor: theme.bgElevated }]}
          >
            <Ionicons name="chevron-forward" size={20} color={theme.text} />
          </Pressable>
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          title="Add session"
          variant="secondary"
          onPress={() => router.push({ pathname: '/add-session', params: { weekStart: format(weekStart, 'yyyy-MM-dd') } })}
          style={{ flex: 1 }}
        />
        <Button
          title="Generate week"
          onPress={() => router.push({ pathname: '/generate', params: { weekStart: format(weekStart, 'yyyy-MM-dd') } })}
          style={{ flex: 1 }}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={{ marginTop: 12 }}>
        <View style={{ gap: 12, paddingBottom: 40 }}>
          {days.map((d) => {
            const isMatchDay = d.sessions.some((s) => s.typeId === 'match');
            return (
              <Card
                key={d.dateStr}
                style={[
                  isMatchDay && { borderColor: theme.accent, borderWidth: 1.5 },
                ]}
              >
                <View style={styles.dayHeader}>
                  <Heading size="caption" dim>
                    {format(d.date, 'EEEE').toUpperCase()}
                  </Heading>
                  <Heading size="caption" dim>
                    {format(d.date, 'MMM d')}
                  </Heading>
                </View>
                {d.sessions.length === 0 ? (
                  <Pressable
                    onPress={() =>
                      router.push({ pathname: '/add-session', params: { date: d.dateStr } })
                    }
                    style={styles.emptyDay}
                  >
                    <Ionicons name="add" size={18} color={theme.textMuted} />
                    <Heading size="caption" dim style={{ marginLeft: 6 }}>
                      Add training
                    </Heading>
                  </Pressable>
                ) : (
                  <View style={{ marginTop: 12, gap: 10 }}>
                    {d.sessions.map((s) => {
                      const type = state.sessionTypes.find((t) => t.id === s.typeId);
                      return (
                        <Pressable
                          key={s.id}
                          onPress={() => router.push(`/session/${s.id}`)}
                          onLongPress={() => removeSession(s.id)}
                          style={[styles.row, { borderColor: theme.border }]}
                        >
                          <View style={[styles.colorDot, { backgroundColor: type?.color ?? theme.accent }]} />
                          <View style={{ flex: 1 }}>
                            <Heading size="body" weight="600">
                              {type?.emoji} {s.name}
                            </Heading>
                            <Heading size="caption" dim style={{ marginTop: 2 }}>
                              {s.duration}min · int {s.intensity}/5
                            </Heading>
                          </View>
                          <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </Card>
            );
          })}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16 },
  weekNav: { flexDirection: 'row', gap: 6 },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  emptyDay: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderStyle: 'dashed',
    borderColor: 'transparent',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  colorDot: { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
});
