import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Button } from '@/components/Button';
import { IntensitySlider } from '@/components/IntensitySlider';
import { useOnboardingDraft } from './_draft';

const LABELS = ['Beginner', 'Recreational', 'Committed', 'Competitive', 'Elite'];

export default function FitnessScreen() {
  const router = useRouter();
  const { draft, set } = useOnboardingDraft();
  const [level, setLevel] = useState<1 | 2 | 3 | 4 | 5>(draft.fitnessLevel ?? 3);

  const next = () => {
    set({ fitnessLevel: level });
    router.push('/onboarding/accent');
  };

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, justifyContent: 'space-between' }}>
        <View>
          <Heading size="caption" dim>
            STEP 4 OF 5
          </Heading>
          <Heading size="h1" style={{ marginTop: 8, marginBottom: 32 }}>
            Current fitness level
          </Heading>
          <IntensitySlider value={level} onChange={(v) => setLevel(v)} />
          <Heading size="h3" style={{ marginTop: 32, textAlign: 'center' }}>
            {LABELS[level - 1]}
          </Heading>
          <Heading size="caption" dim style={{ marginTop: 8, textAlign: 'center' }}>
            We'll calibrate volume and intensity around this.
          </Heading>
        </View>
        <Button title="Continue" onPress={next} />
      </View>
    </Screen>
  );
}
