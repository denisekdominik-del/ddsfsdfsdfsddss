import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Button } from '@/components/Button';
import { useOnboardingDraft } from './_draft';
import { useTheme } from '@/hooks/useTheme';
import { ACCENT_COLORS, ACCENT_OPTIONS } from '@/constants/colors';
import { useTrainingStore } from '@/hooks/useTrainingStore';
import type { AccentColor, AthleteProfile } from '@/types';

export default function AccentScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { draft, reset } = useOnboardingDraft();
  const { setProfile, completeOnboarding } = useTrainingStore();
  const [accent, setAccent] = useState<AccentColor>(draft.accent ?? 'blue');

  const finish = async () => {
    const profile: AthleteProfile = {
      name: draft.name ?? 'Athlete',
      sport: draft.sport ?? '',
      position: draft.position ?? '',
      goal: draft.goal ?? 'balance',
      fitnessLevel: draft.fitnessLevel ?? 3,
      accent,
    };
    await setProfile(profile);
    await completeOnboarding();
    reset();
    router.replace('/');
  };

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, justifyContent: 'space-between' }}>
        <View>
          <Heading size="caption" dim>
            STEP 5 OF 5
          </Heading>
          <Heading size="h1" style={{ marginTop: 8, marginBottom: 32 }}>
            Pick an accent
          </Heading>
          <View style={styles.grid}>
            {ACCENT_OPTIONS.map((c) => {
              const active = accent === c;
              return (
                <Pressable
                  key={c}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setAccent(c);
                  }}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: ACCENT_COLORS[c],
                      borderColor: active ? theme.text : 'transparent',
                    },
                  ]}
                />
              );
            })}
          </View>
        </View>
        <Button title="Start training" onPress={finish} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, justifyContent: 'center' },
  swatch: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
  },
});
