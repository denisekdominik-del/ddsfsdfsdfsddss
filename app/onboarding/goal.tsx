import React, { useState } from 'react';
import { View, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Button } from '@/components/Button';
import { useOnboardingDraft } from './_draft';
import { useTheme } from '@/hooks/useTheme';
import { DEFAULT_GOAL_OPTIONS } from '@/constants/defaults';
import type { Goal } from '@/types';

export default function GoalScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { draft, set } = useOnboardingDraft();
  const [goal, setGoal] = useState<Goal | undefined>(draft.goal);

  const next = () => {
    if (!goal) return;
    set({ goal });
    router.push('/onboarding/fitness');
  };

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, justifyContent: 'space-between' }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Heading size="caption" dim>
            STEP 3 OF 5
          </Heading>
          <Heading size="h1" style={{ marginTop: 8, marginBottom: 32 }}>
            Your primary goal
          </Heading>
          <View style={{ gap: 12 }}>
            {DEFAULT_GOAL_OPTIONS.map((opt) => {
              const active = goal === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setGoal(opt.id)}
                  style={[
                    styles.option,
                    {
                      backgroundColor: theme.bgElevated,
                      borderColor: active ? theme.accent : theme.border,
                      borderWidth: active ? 2 : StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <Heading size="h3">{opt.label}</Heading>
                  <Heading size="caption" dim style={{ marginTop: 4 }}>
                    {opt.description}
                  </Heading>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
        <Button title="Continue" onPress={next} disabled={!goal} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  option: {
    padding: 20,
    borderRadius: 14,
  },
});
