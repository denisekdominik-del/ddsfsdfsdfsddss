import React, { useState } from 'react';
import { View, Pressable, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { useOnboardingDraft } from './_draft';
import { useTheme } from '@/hooks/useTheme';
import { SPORT_SUGGESTIONS } from '@/constants/defaults';

export default function SportScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { draft, set } = useOnboardingDraft();
  const [sport, setSport] = useState(draft.sport ?? '');
  const [position, setPosition] = useState(draft.position ?? '');

  const next = () => {
    set({ sport: sport.trim(), position: position.trim() });
    router.push('/onboarding/goal');
  };

  return (
    <Screen scroll={false}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={{ flex: 1, justifyContent: 'space-between' }}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Heading size="caption" dim>
              STEP 2 OF 5
            </Heading>
            <Heading size="h1" style={{ marginTop: 8, marginBottom: 32 }}>
              Your sport
            </Heading>
            <Input
              label="Sport"
              value={sport}
              onChangeText={setSport}
              placeholder="e.g. Floorball"
            />
            <View style={styles.chips}>
              {SPORT_SUGGESTIONS.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setSport(s)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: sport === s ? theme.accent : theme.bgElevated,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Heading size="caption" color={sport === s ? '#fff' : theme.text}>
                    {s}
                  </Heading>
                </Pressable>
              ))}
            </View>
            <Input
              label="Position / role"
              value={position}
              onChangeText={setPosition}
              placeholder="e.g. Center forward"
              containerStyle={{ marginTop: 24 }}
            />
          </ScrollView>
          <Button title="Continue" onPress={next} disabled={!sport.trim()} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
