import React, { useState, useMemo } from 'react';
import { View, ScrollView, StyleSheet, Pressable, TextInput, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { format, parseISO } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { IntensityBadge } from '@/components/IntensityBadge';
import { IntensitySlider } from '@/components/IntensitySlider';
import { CompleteToggle } from '@/components/CompleteToggle';
import { useTheme } from '@/hooks/useTheme';
import { useTrainingStore } from '@/hooks/useTrainingStore';
import { regenerateSingleSession } from '@/services/aiService';

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { state, updateSession, removeSession } = useTrainingStore();
  const session = useMemo(() => state.sessions.find((s) => s.id === id), [state.sessions, id]);

  const [notes, setNotes] = useState(session?.notes ?? '');
  const [regenerating, setRegenerating] = useState(false);
  const [showAdjust, setShowAdjust] = useState(false);
  const [newIntensity, setNewIntensity] = useState<1 | 2 | 3 | 4 | 5>(session?.intensity ?? 3);

  if (!session) {
    return (
      <Screen>
        <Heading size="h2">Session not found</Heading>
        <Button title="Back" onPress={() => router.back()} style={{ marginTop: 16 }} />
      </Screen>
    );
  }

  const type = state.sessionTypes.find((t) => t.id === session.typeId);

  const saveNotes = () => updateSession(session.id, { notes });

  const toggleComplete = () => {
    updateSession(session.id, { completed: !session.completed });
  };

  const handleRegenerate = async () => {
    if (!state.profile) return;
    setRegenerating(true);
    try {
      const updated = await regenerateSingleSession(session, state.profile, state.sessionTypes, newIntensity);
      await updateSession(session.id, {
        name: updated.name,
        duration: updated.duration,
        intensity: newIntensity,
        exercises: updated.exercises,
      });
      setShowAdjust(false);
    } catch (e) {
      Alert.alert('Could not regenerate', e instanceof Error ? e.message : 'Try again');
    } finally {
      setRegenerating(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete session?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeSession(session.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <Pressable onPress={handleDelete} style={styles.iconBtn}>
          <Ionicons name="trash-outline" size={22} color={theme.danger} />
        </Pressable>
      </View>

      <Heading size="caption" dim>
        {type?.emoji} {type?.name?.toUpperCase()} · {format(parseISO(session.date), 'EEE, MMM d').toUpperCase()}
      </Heading>
      <Heading size="h1" style={{ marginTop: 8 }}>
        {session.name}
      </Heading>

      <View style={styles.metaRow}>
        <IntensityBadge value={session.intensity} />
        <Heading size="caption" dim>
          {session.duration} min
        </Heading>
        <Heading size="caption" dim>
          {session.exercises.length} exercises
        </Heading>
      </View>

      <View style={styles.completeRow}>
        <CompleteToggle done={session.completed} onToggle={toggleComplete} />
        <Heading size="body" style={{ marginLeft: 12 }} weight="600">
          {session.completed ? 'Completed' : 'Mark complete'}
        </Heading>
      </View>

      <Heading size="caption" dim style={styles.section}>
        EXERCISES
      </Heading>
      <View style={{ gap: 10 }}>
        {session.exercises.map((ex, i) => (
          <Card key={i}>
            <View style={styles.exHeader}>
              <Heading size="body" weight="600" style={{ flex: 1 }}>
                {ex.name}
              </Heading>
              {ex.sets !== undefined && (
                <Heading size="caption" dim>
                  {ex.sets} × {ex.reps ?? ''}
                </Heading>
              )}
            </View>
            {(ex.rest || ex.notes) && (
              <Heading size="caption" dim style={{ marginTop: 6 }}>
                {ex.rest ? `Rest ${ex.rest}` : ''}{ex.rest && ex.notes ? ' · ' : ''}{ex.notes ?? ''}
              </Heading>
            )}
          </Card>
        ))}
      </View>

      <Heading size="caption" dim style={styles.section}>
        NOTES
      </Heading>
      <Card>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          onBlur={saveNotes}
          placeholder="How did it feel? RPE, soreness, anything to remember…"
          placeholderTextColor={theme.textMuted}
          multiline
          style={{ minHeight: 80, color: theme.text, fontSize: 16, padding: 0 }}
        />
      </Card>

      {!showAdjust ? (
        <Button
          title="Adjust intensity"
          variant="secondary"
          onPress={() => setShowAdjust(true)}
          style={{ marginTop: 24 }}
        />
      ) : (
        <Card style={{ marginTop: 24 }}>
          <Heading size="caption" dim>
            ADJUST & REGENERATE
          </Heading>
          <View style={{ marginTop: 12 }}>
            <IntensitySlider value={newIntensity} onChange={setNewIntensity} label="New intensity" />
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            <Button
              title="Cancel"
              variant="ghost"
              onPress={() => setShowAdjust(false)}
              style={{ flex: 1 }}
            />
            <Button
              title={regenerating ? 'Working…' : 'Regenerate'}
              onPress={handleRegenerate}
              loading={regenerating}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  iconBtn: { padding: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
  completeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
  },
  section: { marginTop: 28, marginBottom: 12 },
  exHeader: { flexDirection: 'row', alignItems: 'center' },
});
