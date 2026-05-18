import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { IntensitySlider } from '@/components/IntensitySlider';
import { useTheme } from '@/hooks/useTheme';
import { useTrainingStore } from '@/hooks/useTrainingStore';
import { DEFAULT_GOAL_OPTIONS } from '@/constants/defaults';
import type { Goal } from '@/types';

export default function EditProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { state, updateProfile } = useTrainingStore();
  const p = state.profile;

  const [name, setName] = useState(p?.name ?? '');
  const [sport, setSport] = useState(p?.sport ?? '');
  const [position, setPosition] = useState(p?.position ?? '');
  const [goal, setGoal] = useState<Goal>(p?.goal ?? 'balance');
  const [level, setLevel] = useState<1 | 2 | 3 | 4 | 5>(p?.fitnessLevel ?? 3);

  const save = async () => {
    await updateProfile({ name, sport, position, goal, fitnessLevel: level });
    router.back();
  };

  return (
    <Screen scroll={false}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.header}>
          <Heading size="h1">Edit profile</Heading>
          <Pressable onPress={() => router.back()} style={styles.close}>
            <Ionicons name="close" size={22} color={theme.text} />
          </Pressable>
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Input label="Name" value={name} onChangeText={setName} />
          <Input label="Sport" value={sport} onChangeText={setSport} />
          <Input label="Position" value={position} onChangeText={setPosition} />
          <Heading size="caption" dim style={{ marginBottom: 8 }}>
            GOAL
          </Heading>
          <View style={{ gap: 8, marginBottom: 20 }}>
            {DEFAULT_GOAL_OPTIONS.map((opt) => {
              const active = goal === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setGoal(opt.id)}
                  style={[
                    styles.opt,
                    {
                      backgroundColor: theme.bgElevated,
                      borderColor: active ? theme.accent : theme.border,
                      borderWidth: active ? 2 : StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <Heading size="body">{opt.label}</Heading>
                </Pressable>
              );
            })}
          </View>
          <Heading size="caption" dim style={{ marginBottom: 8 }}>
            FITNESS LEVEL
          </Heading>
          <IntensitySlider value={level} onChange={setLevel} />
        </ScrollView>
        <Button title="Save" onPress={save} style={{ marginTop: 16 }} />
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  close: { padding: 6 },
  opt: { padding: 14, borderRadius: 12 },
});
