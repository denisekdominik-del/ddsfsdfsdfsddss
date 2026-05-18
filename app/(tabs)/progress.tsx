import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { format, startOfWeek, addWeeks, parseISO, isAfter, differenceInCalendarDays } from 'date-fns';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Card } from '@/components/Card';
import { BarChart } from '@/components/BarChart';
import { DonutChart } from '@/components/DonutChart';
import { useTheme } from '@/hooks/useTheme';
import { useTrainingStore } from '@/hooks/useTrainingStore';

export default function ProgressScreen() {
  const theme = useTheme();
  const { state } = useTrainingStore();

  const weeklyVolume = useMemo(() => {
    const weeks = [];
    const now = new Date();
    for (let i = 7; i >= 0; i--) {
      const weekStart = startOfWeek(addWeeks(now, -i), { weekStartsOn: 1 });
      const weekEnd = addWeeks(weekStart, 1);
      const minutes = state.sessions
        .filter((s) => {
          const d = parseISO(s.date);
          return d >= weekStart && d < weekEnd && s.completed;
        })
        .reduce((sum, s) => sum + s.duration, 0);
      weeks.push({ label: format(weekStart, 'M/d'), value: minutes });
    }
    return weeks;
  }, [state.sessions]);

  const streak = useMemo(() => {
    const completed = state.sessions
      .filter((s) => s.completed)
      .map((s) => s.date)
      .sort();
    if (completed.length === 0) return 0;
    const uniqueDates = Array.from(new Set(completed));
    uniqueDates.sort();
    let streak = 0;
    let cursor = new Date();
    for (let i = uniqueDates.length - 1; i >= 0; i--) {
      const d = parseISO(uniqueDates[i]);
      const diff = differenceInCalendarDays(cursor, d);
      if (diff === 0 || diff === 1) {
        streak++;
        cursor = d;
      } else {
        break;
      }
    }
    return streak;
  }, [state.sessions]);

  const breakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of state.sessions) {
      if (!s.completed) continue;
      map.set(s.typeId, (map.get(s.typeId) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([typeId, value]) => {
        const t = state.sessionTypes.find((x) => x.id === typeId);
        return { label: t?.name ?? typeId, value, color: t?.color ?? theme.accent };
      })
      .sort((a, b) => b.value - a.value);
  }, [state.sessions, state.sessionTypes, theme.accent]);

  const planned = state.sessions.filter((s) => !isAfter(parseISO(s.date), new Date())).length;
  const done = state.sessions.filter((s) => s.completed).length;
  const ratio = planned > 0 ? Math.round((done / planned) * 100) : 0;

  return (
    <Screen>
      <Heading size="caption" dim>
        PROGRESS
      </Heading>
      <Heading size="h1" style={{ marginTop: 4, marginBottom: 24 }}>
        Your training
      </Heading>

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Heading size="large" color={theme.accent}>
            {streak}
          </Heading>
          <Heading size="caption" dim style={{ marginTop: 4 }}>
            DAY STREAK
          </Heading>
        </Card>
        <Card style={styles.statCard}>
          <Heading size="large">{ratio}%</Heading>
          <Heading size="caption" dim style={{ marginTop: 4 }}>
            COMPLETION
          </Heading>
        </Card>
      </View>

      <Heading size="caption" dim style={styles.section}>
        WEEKLY VOLUME (LAST 8 WEEKS)
      </Heading>
      <Card>
        <BarChart data={weeklyVolume} formatValue={(v) => `${v} min`} />
      </Card>

      <Heading size="caption" dim style={styles.section}>
        SESSION TYPE BREAKDOWN
      </Heading>
      <Card style={{ alignItems: 'center' }}>
        {breakdown.length === 0 ? (
          <Heading size="body" dim>
            Complete sessions to see your breakdown.
          </Heading>
        ) : (
          <>
            <DonutChart data={breakdown} />
            <View style={styles.legend}>
              {breakdown.map((b) => (
                <View key={b.label} style={styles.legendRow}>
                  <View style={[styles.legendDot, { backgroundColor: b.color }]} />
                  <Heading size="caption">
                    {b.label} · {b.value}
                  </Heading>
                </View>
              ))}
            </View>
          </>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, alignItems: 'center' },
  section: { marginTop: 24, marginBottom: 12 },
  legend: { marginTop: 16, gap: 6, alignSelf: 'stretch' },
  legendRow: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
});
