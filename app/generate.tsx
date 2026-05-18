import React, { useState, useMemo } from 'react';
import { View, ScrollView, StyleSheet, ActivityIndicator, Alert, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { format, startOfWeek, addDays, parseISO } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { useTheme } from '@/hooks/useTheme';
import { useTrainingStore } from '@/hooks/useTrainingStore';
import { generateWeekPlan } from '@/services/aiService';
import type { TrainingSession } from '@/types';

export default function GenerateScreen() {
  const router = useRouter();
  const theme = useTheme();
  const params = useLocalSearchParams<{ weekStart?: string }>();
  const { state, replaceWeekSessions } = useTrainingStore();

  const weekStart = useMemo(() => {
    if (params.weekStart) return params.weekStart;
    return format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
  }, [params.weekStart]);

  const [loading, setLoading] = useState(false);
  const [streamText, setStreamText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const committedThisWeek = useMemo(() => {
    const start = parseISO(weekStart);
    const end = addDays(start, 7);
    return state.sessions.filter((s) => {
      const d = parseISO(s.date);
      return d >= start && d < end && s.source === 'user';
    });
  }, [state.sessions, weekStart]);

  const generate = async () => {
    if (!state.profile) return;
    setError(null);
    setStreamText('');
    setLoading(true);
    try {
      const plan = await generateWeekPlan({
        profile: state.profile,
        committed: committedThisWeek,
        weekStart,
        types: state.sessionTypes,
        onChunk: (t) => setStreamText(t),
      });

      const generated: TrainingSession[] = [];
      for (const day of plan.days) {
        for (let i = 0; i < day.sessions.length; i++) {
          const s = day.sessions[i];
          const matchType =
            state.sessionTypes.find((t) => t.id === s.type) ??
            state.sessionTypes.find((t) => t.name.toLowerCase() === s.type.toLowerCase()) ??
            state.sessionTypes[0];
          const intensity = Math.max(1, Math.min(5, Math.round(s.intensity))) as 1 | 2 | 3 | 4 | 5;
          generated.push({
            id: `${day.day}-${i}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            date: day.day,
            typeId: matchType.id,
            name: s.name,
            duration: s.duration,
            intensity,
            exercises: s.exercises ?? [],
            completed: false,
            source: 'ai',
          });
        }
      }
      await replaceWeekSessions(weekStart, generated);
      router.back();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to generate plan';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll={false}>
      <View style={styles.header}>
        <View>
          <Heading size="caption" dim>
            AI PLAN
          </Heading>
          <Heading size="h1" style={{ marginTop: 4 }}>
            Generate week
          </Heading>
          <Heading size="caption" dim style={{ marginTop: 4 }}>
            Starting {format(parseISO(weekStart), 'EEE, MMM d')}
          </Heading>
        </View>
        <Pressable onPress={() => router.back()} style={styles.close}>
          <Ionicons name="close" size={22} color={theme.text} />
        </Pressable>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 16, paddingBottom: 20 }}>
        <Card>
          <Heading size="caption" dim>
            ATHLETE
          </Heading>
          <Heading size="body" style={{ marginTop: 6 }}>
            {state.profile?.name} · {state.profile?.sport}
            {state.profile?.position ? ` · ${state.profile.position}` : ''}
          </Heading>
          <Heading size="caption" dim style={{ marginTop: 6 }}>
            Goal: {state.profile?.goal} · Fitness {state.profile?.fitnessLevel}/5
          </Heading>
        </Card>

        <Card>
          <Heading size="caption" dim>
            COMMITTED THIS WEEK ({committedThisWeek.length})
          </Heading>
          {committedThisWeek.length === 0 ? (
            <Heading size="caption" dim style={{ marginTop: 8 }}>
              No team sessions added. Add them on the Schedule tab for a better plan.
            </Heading>
          ) : (
            <View style={{ marginTop: 12, gap: 8 }}>
              {committedThisWeek.map((s) => {
                const t = state.sessionTypes.find((x) => x.id === s.typeId);
                return (
                  <Heading key={s.id} size="caption" dim>
                    {format(parseISO(s.date), 'EEE')} · {t?.name} · {s.name} ({s.duration}m, int {s.intensity})
                  </Heading>
                );
              })}
            </View>
          )}
        </Card>

        {loading && (
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <ActivityIndicator color={theme.accent} />
              <Heading size="body" style={{ marginLeft: 12 }}>
                Drafting your week...
              </Heading>
            </View>
            {streamText.length > 0 && (
              <Heading size="caption" dim style={{ marginTop: 12 }} numberOfLines={6}>
                {streamText.slice(-400)}
              </Heading>
            )}
          </Card>
        )}

        {!loading && !streamText && <SkeletonPreview />}

        {error && (
          <Card>
            <Heading size="caption" color={theme.danger}>
              {error}
            </Heading>
          </Card>
        )}
      </ScrollView>

      <Button
        title={loading ? 'Generating…' : 'Generate plan'}
        onPress={generate}
        loading={loading}
        disabled={!state.profile}
      />
    </Screen>
  );
}

function SkeletonPreview() {
  const theme = useTheme();
  return (
    <View style={{ gap: 12 }}>
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={{
            height: 80,
            borderRadius: 14,
            backgroundColor: theme.bgElevated,
            opacity: 0.5,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  close: { padding: 6 },
});
