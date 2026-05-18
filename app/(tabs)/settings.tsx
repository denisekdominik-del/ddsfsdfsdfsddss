import React from 'react';
import { View, Pressable, StyleSheet, Switch, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Card } from '@/components/Card';
import { useTheme } from '@/hooks/useTheme';
import { useTrainingStore } from '@/hooks/useTrainingStore';
import { ACCENT_COLORS, ACCENT_OPTIONS } from '@/constants/colors';
import type { AccentColor } from '@/types';

export default function SettingsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { state, updateProfile, setNotificationPref, resetAll } = useTrainingStore();

  return (
    <Screen>
      <Heading size="caption" dim>
        SETTINGS
      </Heading>
      <Heading size="h1" style={{ marginTop: 4, marginBottom: 24 }}>
        {state.profile?.name ?? 'Athlete'}
      </Heading>

      <Heading size="caption" dim style={styles.section}>
        PROFILE
      </Heading>
      <Card padded={false}>
        <Row label="Name" value={state.profile?.name ?? '—'} onPress={() => router.push('/edit-profile')} />
        <Divider />
        <Row label="Sport" value={state.profile?.sport ?? '—'} onPress={() => router.push('/edit-profile')} />
        <Divider />
        <Row label="Position" value={state.profile?.position || '—'} onPress={() => router.push('/edit-profile')} />
        <Divider />
        <Row label="Goal" value={state.profile?.goal ?? '—'} onPress={() => router.push('/edit-profile')} />
        <Divider />
        <Row label="Fitness level" value={`${state.profile?.fitnessLevel ?? 3}/5`} onPress={() => router.push('/edit-profile')} />
      </Card>

      <Heading size="caption" dim style={styles.section}>
        ACCENT COLOR
      </Heading>
      <Card>
        <View style={styles.swatches}>
          {ACCENT_OPTIONS.map((c) => {
            const active = state.profile?.accent === c;
            return (
              <Pressable
                key={c}
                onPress={() => updateProfile({ accent: c as AccentColor })}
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
      </Card>

      <Heading size="caption" dim style={styles.section}>
        SESSION TYPES
      </Heading>
      <Card padded={false}>
        <Row
          label="Customize types"
          value={`${state.sessionTypes.length} types`}
          onPress={() => router.push('/session-types')}
        />
      </Card>

      <Heading size="caption" dim style={styles.section}>
        NOTIFICATIONS
      </Heading>
      <Card padded={false}>
        {state.sessionTypes.map((t, i) => {
          const pref = state.notifications.find((n) => n.typeId === t.id);
          const enabled = pref?.enabled ?? false;
          return (
            <React.Fragment key={t.id}>
              {i > 0 && <Divider />}
              <View style={styles.row}>
                <Heading size="body">
                  {t.emoji}  {t.name}
                </Heading>
                <Switch
                  value={enabled}
                  onValueChange={(v) =>
                    setNotificationPref({
                      typeId: t.id,
                      enabled: v,
                      reminderMinutesBefore: pref?.reminderMinutesBefore ?? 60,
                    })
                  }
                  trackColor={{ false: theme.border, true: theme.accent }}
                />
              </View>
            </React.Fragment>
          );
        })}
      </Card>

      <Heading size="caption" dim style={styles.section}>
        DATA
      </Heading>
      <Card padded={false}>
        <Row label="Export week as PDF" value="" onPress={() => Alert.alert('Coming soon', 'PDF export is on the roadmap.')} />
        <Divider />
        <Row
          label="Reset all data"
          value=""
          danger
          onPress={() =>
            Alert.alert('Reset everything?', 'This deletes your profile, schedule, and history.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Reset',
                style: 'destructive',
                onPress: async () => {
                  await resetAll();
                  router.replace('/onboarding/name');
                },
              },
            ])
          }
        />
      </Card>

      <Heading size="caption" dim style={{ marginTop: 32, textAlign: 'center' }}>
        Forma · v1.0
      </Heading>
    </Screen>
  );
}

function Row({
  label,
  value,
  onPress,
  danger,
}: {
  label: string;
  value: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <Heading size="body" color={danger ? theme.danger : undefined}>
        {label}
      </Heading>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {value !== '' && (
          <Heading size="body" dim style={{ marginRight: 8 }}>
            {value}
          </Heading>
        )}
        <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
      </View>
    </Pressable>
  );
}

function Divider() {
  const theme = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: theme.border, marginHorizontal: 16 }} />;
}

const styles = StyleSheet.create({
  section: { marginTop: 24, marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  swatches: { flexDirection: 'row', justifyContent: 'space-between' },
  swatch: { width: 40, height: 40, borderRadius: 20, borderWidth: 3 },
});
