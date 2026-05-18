import React from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useColorScheme, View, ActivityIndicator } from 'react-native';
import { TrainingStoreProvider, useTrainingStore } from '@/hooks/useTrainingStore';
import { lightTheme, darkTheme } from '@/constants/colors';

function Gate({ children }: { children: React.ReactNode }) {
  const { state, ready } = useTrainingStore();
  const router = useRouter();
  const segments = useSegments();
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? darkTheme : lightTheme;

  React.useEffect(() => {
    if (!ready) return;
    const inOnboarding = segments[0] === 'onboarding';
    if (!state.onboardingComplete && !inOnboarding) {
      router.replace('/onboarding/name');
    } else if (state.onboardingComplete && inOnboarding) {
      router.replace('/');
    }
  }, [ready, state.onboardingComplete, segments, router]);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.bg }}>
        <ActivityIndicator color={theme.textDim} />
      </View>
    );
  }
  return <>{children}</>;
}

export default function RootLayout() {
  const scheme = useColorScheme();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <TrainingStoreProvider>
          <Gate>
            <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: scheme === 'dark' ? '#000' : '#fff' },
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="onboarding" />
              <Stack.Screen name="generate" options={{ presentation: 'modal' }} />
              <Stack.Screen name="session/[id]" options={{ presentation: 'card' }} />
              <Stack.Screen name="session-types" options={{ presentation: 'modal' }} />
              <Stack.Screen name="add-session" options={{ presentation: 'modal' }} />
              <Stack.Screen name="edit-profile" options={{ presentation: 'modal' }} />
            </Stack>
          </Gate>
        </TrainingStoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
