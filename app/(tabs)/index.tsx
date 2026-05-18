import React, { useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { format, isToday, isTomorrow, addDays, startOfWeek, endOfWeek, parseISO } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Card } from '@/components/Card';
import { SessionCard } from '@/components/SessionCard';
import { LoadRing } from '@/components/LoadRing';
import { Button } from '@/components/Button';
import { useTheme } from '@/hooks/useTheme';
import { useTrainingStore } from '@/hooks/useTrainingStore';

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { state } = useTrainingStore();

  const today = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);
  const tomorrow = useMemo(() => format(addDays(new Date(), 1), 'yyyy-MM-dd'), []);

  const todaySessions = state.sessions.filter((s) => s.date === today);
  const tomorrowSessions = state.sessions.filter((s) => s.date === tomorrow);

  const { loadProgress, completedThisWeek, totalThisWeek } = useMemo(() => {
    const wkStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const wkEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
    const inWeek = state.sessions.filter((s) => {
      const d = parseISO(s.date);
      return d >= wkStart && d <= wkEnd;
    });
    const totalLoad = inWeek.reduce((sum, s) => {
      const type = state.sessionTypes.find((t) => t.id === s.typeId);
      const weight = type?.intensityWeight ?? 0.5;
      return sum + (s.intensity / 5) * weight * (s.duration / 60);
    }, 0);
    const targetLoad = Math.max(3, (state.profile?.fitnessLevel ?? 3) * 1.4);
    return {
      loadProgress: Math.min(1, totalLoad / targetLoad),
      completedThisWeek: inWeek.filter((s) => s.completed).length,
      totalThisWeek: inWeek.length,
    };
  }, [state.sessions, state.sessionTypes, state.profile]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  return (
    <Screen>
      <View style={{ marginBottom: 24 }}>
        <Heading size="caption" dim>
          {format(new Date(), 'EEEE, MMM d').toUpperCase()}
        </Heading>
        <Heading size="h1" style={{ marginTop: 6 }}>
          {greeting},
        </Heading>
        <Heading size="h1">{state.profile?.name ?? 'Athlete'}.</Heading>
      </View>

      <Heading size="caption" dim style={styles.section}>
        TODAY
      </Heading>
      {todaySessions.length === 0 ? (
        <Card>
          <Heading size="h3">No session today</Heading>
          <Heading size="caption" dim style={{ marginTop: 6 }}>
            Generate a week, or add team training to get started.
          </Heading>
          <Button
            title="Generate week"
            onPress={() => router.push('/generate')}
            style={{ marginTop: 16 }}
          />
        </Card>
      ) : (
        <View style={{ gap: 12 }}>
          {todaySessions.map((s) => (
            <SessionCard
              key={s.id}
              session={s}
              large
              onPress={() => router.push(`/session/${s.id}`)}
            />
          ))}
        </View>
      )}

      <Heading size="caption" dim style={styles.section}>
        WEEKLY LOAD
      </Heading>
      <Card style={{ alignItems: 'center' }}>
        <LoadRing
          progress={loadProgress}
          label={`${completedThisWeek}/${totalThisWeek} sessions done`}
          sublabel="vs. target load"
        />
      </Card>

      <Heading size="caption" dim style={styles.section}>
        NEXT UP
      </Heading>
      {tomorrowSessions.length === 0 ? (
        <Card>
          <Heading size="body" dim>
            Nothing scheduled for tomorrow.
          </Heading>
        </Card>
      ) : (
        <View style={{ gap: 12 }}>
          {tomorrowSessions.map((s) => (
            <SessionCard key={s.id} session={s} onPress={() => router.push(`/session/${s.id}`)} />
          ))}
        </View>
      )}

      <Pressable onPress={() => router.push('/add-session')} style={[styles.quickAdd, { borderColor: theme.border }]}>
        <Ionicons name="add-circle-outline" size={22} color={theme.text} />
        <Heading size="body" style={{ marginLeft: 10 }}>
          Quick-add team training
        </Heading>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 28, marginBottom: 12 },
  quickAdd: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderStyle: 'dashed',
  },
});
