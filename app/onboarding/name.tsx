import React, { useState } from 'react';
import { View, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { useOnboardingDraft } from './_draft';

export default function NameScreen() {
  const router = useRouter();
  const { draft, set } = useOnboardingDraft();
  const [name, setName] = useState(draft.name ?? '');

  const next = () => {
    set({ name: name.trim() });
    router.push('/onboarding/sport');
  };

  return (
    <Screen scroll={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={{ flex: 1, justifyContent: 'space-between' }}>
          <View>
            <Heading size="caption" dim>
              STEP 1 OF 5
            </Heading>
            <Heading size="h1" style={{ marginTop: 8, marginBottom: 32 }}>
              What's your name?
            </Heading>
            <Input
              autoFocus
              value={name}
              onChangeText={setName}
              placeholder="First name"
              returnKeyType="next"
              onSubmitEditing={next}
            />
          </View>
          <Button title="Continue" onPress={next} disabled={!name.trim()} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
