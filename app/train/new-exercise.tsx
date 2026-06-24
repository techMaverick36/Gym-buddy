import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Field } from '@/components/Bits';
import { Button } from '@/components/Button';
import { ScreenHeader } from '@/components/ScreenHeader';
import { muscleGroupNames } from '@/logic/muscleGroups';
import { useProgramStore } from '@/stores/program';
import { colors, radius, spacing, type } from '@/theme';

const equipmentOptions = ['bodyweight', 'dumbbell', 'barbell', 'machine', 'cable', 'other'];

/**
 * iOS modal: create a custom exercise (name + muscle groups + equipment).
 * Stored on-device; appears instantly in the builder and the library.
 */
export default function NewExercise() {
  const router = useRouter();
  const addCustomExercise = useProgramStore((s) => s.addCustomExercise);

  const [name, setName] = useState('');
  const [groups, setGroups] = useState<string[]>([]);
  const [equipment, setEquipment] = useState(equipmentOptions[0]);

  const canSave = name.trim().length > 0 && groups.length > 0;

  const toggleGroup = (group: string) =>
    setGroups((g) => (g.includes(group) ? g.filter((x) => x !== group) : [...g, group]));

  const save = () => {
    if (!canSave) return;
    addCustomExercise({
      name,
      // Store the display-level tags lowercase ('legs', 'arms', …) — the
      // shared muscle-group filter map resolves them everywhere.
      muscleGroups: groups.map((g) => g.toLowerCase()),
      equipment,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScreenHeader title="Add your own exercise" back="cancel" />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm }}
        keyboardShouldPersistTaps="handled"
      >
        <Field
          label="Exercise name"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Sandbag Carry"
          autoFocus
          autoCapitalize="words"
        />

        <Text style={[type.footnote, { fontWeight: '600', marginTop: spacing.xl, marginBottom: 8 }]}>
          Muscle groups
        </Text>
        <View style={styles.chips}>
          {muscleGroupNames.map((group) => {
            const active = groups.includes(group);
            return (
              <Pressable key={group} onPress={() => toggleGroup(group)}>
                <Text style={[styles.chip, active && styles.chipActive]}>{group}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[type.footnote, { fontWeight: '600', marginTop: spacing.xl, marginBottom: 8 }]}>
          Equipment
        </Text>
        <View style={styles.chips}>
          {equipmentOptions.map((option) => {
            const active = equipment === option;
            return (
              <Pressable key={option} onPress={() => setEquipment(option)}>
                <Text style={[styles.chip, active && styles.chipActive]}>{option}</Text>
              </Pressable>
            );
          })}
        </View>

        <Button
          label="Save exercise"
          style={{ marginTop: spacing.xxl }}
          onPress={canSave ? save : undefined}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    color: colors.textSecondary,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
    fontWeight: '600',
    overflow: 'hidden',
  },
  chipActive: { color: '#fff', backgroundColor: colors.primary },
});
