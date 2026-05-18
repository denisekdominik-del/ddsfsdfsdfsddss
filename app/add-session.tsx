import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { format } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IntensitySlider } from '@/components/IntensitySlider';
import { useTheme } from '@/hooks/useTheme';
import { useTrainingStore } from '@/hooks/useTrainingStore';
import type { TrainingSession } from '@/types';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function AddSessionScreen() {
  const router = useRouter();
  const theme = useTheme();
  const params = useLocalSearchParams<{ date?: string; weekStart?: string }>();
  const { state, addSession } = useTrainingStore();

  const initialDate = params.date ?? format(new Date(), 'yyyy-MM-dd');
  const [date, setDate] = useState(initialDate);
  const [typeId, setTypeId] = useState(state.sessionTypes[0]?.id ?? '');
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('60');
  const [intensity, setIntensity] = useState<1 | 2 | 3 | 4 | 5>(3);

  const save = async () => {
    if (!typeId || !name.trim()) return;
    const session: TrainingSession = {
      id: `${date}-user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date,
      typeId,
      name: name.trim(),
      duration: parseInt(duration, 10) || 60,
      intensity,
      exercises: [],
      completed: false,
      source: 'user',
    };
    await addSession(session);
    router.back();
  };

  return (
    <Screen scroll={false}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.header}>
          <View>
            <Heading size="caption" dim>
              NEW SESSION
            </Heading>
            <Heading size="h1" style={{ marginTop: 4 }}>
              Add training
            </Heading>
          </View>
          <Pressable onPress={() => router.back()} style={styles.close}>
            <Ionicons name="close" size={22} color={theme.text} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
          <Heading size="caption" dim style={{ marginBottom: 8 }}>
            TYPE
          </Heading>
          <View style={styles.typeGrid}>
            {state.sessionTypes.map((t) => {
              const active = typeId === t.id;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => setTypeId(t.id)}
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: active ? t.color : theme.bgElevated,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Heading size="caption" color={active ? '#fff' : theme.text}>
                    {t.emoji} {t.name}
                  </Heading>
                </Pressable>
              );
            })}
          </View>

          <Input
            label="Name"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Team practice"
            containerStyle={{ marginTop: 20 }}
          />

          <Input
            label="Date"
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
          />

          <Input
            label="Duration (minutes)"
            value={duration}
            onChangeText={setDuration}
            keyboardType="number-pad"
          />

          <Heading size="caption" dim style={{ marginBottom: 8, marginTop: 4 }}>
            INTENSITY
          </Heading>
          <IntensitySlider value={intensity} onChange={setIntensity} />
        </ScrollView>

        <Button title="Save session" onPress={save} disabled={!typeId || !name.trim()} />
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  close: { padding: 6 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 100,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
