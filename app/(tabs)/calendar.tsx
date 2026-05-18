import React, { useState, useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { format, addMonths, subMonths } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Card } from '@/components/Card';
import { CalendarGrid } from '@/components/CalendarGrid';
import { SessionCard } from '@/components/SessionCard';
import { useTheme } from '@/hooks/useTheme';
import { useTrainingStore } from '@/hooks/useTrainingStore';

export default function CalendarScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { state } = useTrainingStore();
  const [month, setMonth] = useState(new Date());
  const [selected, setSelected] = useState(new Date());

  const daySessions = useMemo(() => {
    const key = format(selected, 'yyyy-MM-dd');
    return state.sessions.filter((s) => s.date === key);
  }, [selected, state.sessions]);

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Heading size="caption" dim>
            CALENDAR
          </Heading>
          <Heading size="h1" style={{ marginTop: 4 }}>
            {format(month, 'MMMM yyyy')}
          </Heading>
        </View>
        <View style={styles.nav}>
          <Pressable
            onPress={() => setMonth((m) => subMonths(m, 1))}
            style={[styles.navBtn, { backgroundColor: theme.bgElevated }]}
          >
            <Ionicons name="chevron-back" size={20} color={theme.text} />
          </Pressable>
          <Pressable
            onPress={() => {
              setMonth(new Date());
              setSelected(new Date());
            }}
            style={[styles.navBtn, { backgroundColor: theme.bgElevated, paddingHorizontal: 14 }]}
          >
            <Heading size="caption">Today</Heading>
          </Pressable>
          <Pressable
            onPress={() => setMonth((m) => addMonths(m, 1))}
            style={[styles.navBtn, { backgroundColor: theme.bgElevated }]}
          >
            <Ionicons name="chevron-forward" size={20} color={theme.text} />
          </Pressable>
        </View>
      </View>

      <Card padded={false} style={{ padding: 12 }}>
        <CalendarGrid month={month} selected={selected} onSelect={setSelected} />
      </Card>

      <Heading size="caption" dim style={styles.section}>
        {format(selected, 'EEEE, MMM d').toUpperCase()}
      </Heading>

      {daySessions.length === 0 ? (
        <Card>
          <Heading size="body" dim>
            No sessions on this day.
          </Heading>
        </Card>
      ) : (
        <View style={{ gap: 12 }}>
          {daySessions.map((s) => (
            <SessionCard key={s.id} session={s} onPress={() => router.push(`/session/${s.id}`)} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16 },
  nav: { flexDirection: 'row', gap: 6 },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { marginTop: 24, marginBottom: 12 },
});
