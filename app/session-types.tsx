import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Pressable, Alert, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Heading';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { IntensitySlider } from '@/components/IntensitySlider';
import { useTheme } from '@/hooks/useTheme';
import { useTrainingStore } from '@/hooks/useTrainingStore';
import { SESSION_COLOR_PALETTE } from '@/constants/colors';
import type { SessionType } from '@/types';

export default function SessionTypesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { state, addSessionType, updateSessionType, removeSessionType, reorderSessionTypes } = useTrainingStore();
  const [editing, setEditing] = useState<SessionType | null>(null);
  const [creating, setCreating] = useState(false);

  const startCreate = () => {
    setEditing({
      id: `custom-${Date.now()}`,
      name: '',
      emoji: '🔥',
      color: SESSION_COLOR_PALETTE[0],
      intensityWeight: 0.7,
    });
    setCreating(true);
  };

  const startEdit = (t: SessionType) => {
    setEditing({ ...t });
    setCreating(false);
  };

  const move = (id: string, dir: -1 | 1) => {
    const ids = state.sessionTypes.map((t) => t.id);
    const i = ids.indexOf(id);
    if (i === -1) return;
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    reorderSessionTypes(ids);
  };

  const save = async () => {
    if (!editing) return;
    if (!editing.name.trim()) return;
    if (creating) {
      await addSessionType(editing);
    } else {
      await updateSessionType(editing.id, editing);
    }
    setEditing(null);
    setCreating(false);
  };

  const del = (id: string) => {
    Alert.alert('Delete type?', 'Sessions of this type will keep their existing color.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeSessionType(id) },
    ]);
  };

  return (
    <Screen scroll={false}>
      <View style={styles.header}>
        <View>
          <Heading size="caption" dim>
            CUSTOMIZE
          </Heading>
          <Heading size="h1" style={{ marginTop: 4 }}>
            Session types
          </Heading>
        </View>
        <Pressable onPress={() => router.back()} style={styles.close}>
          <Ionicons name="close" size={22} color={theme.text} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={{ gap: 10 }}>
          {state.sessionTypes.map((t, i) => (
            <Card key={t.id} padded={false}>
              <View style={styles.row}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                  <View style={[styles.colorDot, { backgroundColor: t.color }]} />
                  <Heading size="body" weight="600">
                    {t.emoji} {t.name}
                  </Heading>
                </View>
                <Pressable onPress={() => move(t.id, -1)} disabled={i === 0} style={styles.iconBtn}>
                  <Ionicons name="chevron-up" size={18} color={i === 0 ? theme.textMuted : theme.text} />
                </Pressable>
                <Pressable onPress={() => move(t.id, 1)} disabled={i === state.sessionTypes.length - 1} style={styles.iconBtn}>
                  <Ionicons name="chevron-down" size={18} color={i === state.sessionTypes.length - 1 ? theme.textMuted : theme.text} />
                </Pressable>
                <Pressable onPress={() => startEdit(t)} style={styles.iconBtn}>
                  <Ionicons name="create-outline" size={18} color={theme.text} />
                </Pressable>
                <Pressable onPress={() => del(t.id)} style={styles.iconBtn}>
                  <Ionicons name="trash-outline" size={18} color={theme.danger} />
                </Pressable>
              </View>
            </Card>
          ))}
        </View>

        <Button title="Add type" variant="secondary" onPress={startCreate} style={{ marginTop: 20 }} />
      </ScrollView>

      {editing && (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.editor, { backgroundColor: theme.bg, borderColor: theme.border }]}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            <Heading size="h3" style={{ marginBottom: 12 }}>
              {creating ? 'New type' : 'Edit type'}
            </Heading>
            <Input
              label="Name"
              value={editing.name}
              onChangeText={(v) => setEditing({ ...editing, name: v })}
              placeholder="e.g. Sprint"
            />
            <Input
              label="Emoji"
              value={editing.emoji}
              onChangeText={(v) => setEditing({ ...editing, emoji: v.slice(0, 2) })}
              maxLength={2}
            />
            <Heading size="caption" dim style={{ marginBottom: 8 }}>
              COLOR
            </Heading>
            <View style={styles.colorRow}>
              {SESSION_COLOR_PALETTE.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setEditing({ ...editing, color: c })}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: c,
                      borderColor: editing.color === c ? theme.text : 'transparent',
                    },
                  ]}
                />
              ))}
            </View>
            <Heading size="caption" dim style={{ marginTop: 16, marginBottom: 8 }}>
              INTENSITY WEIGHT
            </Heading>
            <IntensitySlider
              value={Math.round(editing.intensityWeight * 5) as 1 | 2 | 3 | 4 | 5}
              onChange={(v) => setEditing({ ...editing, intensityWeight: v / 5 })}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
              <Button title="Cancel" variant="ghost" onPress={() => setEditing(null)} style={{ flex: 1 }} />
              <Button title="Save" onPress={save} style={{ flex: 1 }} disabled={!editing.name.trim()} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  close: { padding: 6 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 4 },
  colorDot: { width: 12, height: 12, borderRadius: 6, marginRight: 12 },
  iconBtn: { padding: 8 },
  editor: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    padding: 20,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
  },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 36, height: 36, borderRadius: 18, borderWidth: 3 },
});
