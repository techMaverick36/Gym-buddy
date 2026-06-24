import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Pick } from '../logic/usePicks';
import { colors, spacing, type } from '../theme';
import { Stepper } from './Bits';
import { GlassCard } from './GlassCard';

interface Props {
  picks: Pick[];
  onSets: (id: string, v: number) => void;
  onReps: (id: string, v: number) => void;
  onMove: (id: string, dir: -1 | 1) => void;
  onRemove: (id: string) => void;
}

/**
 * The editable "Your workout" list: selected exercises in order, each with
 * reorder arrows, a remove button, and sets/reps steppers — so the workout
 * stays fully editable until it's saved (#7).
 */
export function WorkoutPicks({ picks, onSets, onReps, onMove, onRemove }: Props) {
  if (picks.length === 0) return null;
  return (
    <View style={{ gap: 10 }}>
      {picks.map((p, i) => (
        <GlassCard key={p.id}>
          <View style={styles.row}>
            <Text style={styles.index}>{i + 1}</Text>
            <Text style={[type.headline, { flex: 1 }]} numberOfLines={1}>
              {p.name}
            </Text>
            <Pressable onPress={() => onMove(p.id, -1)} disabled={i === 0} hitSlop={8}>
              <Ionicons
                name="chevron-up"
                size={20}
                color={i === 0 ? colors.textTertiary : colors.text}
              />
            </Pressable>
            <Pressable
              onPress={() => onMove(p.id, 1)}
              disabled={i === picks.length - 1}
              hitSlop={8}
            >
              <Ionicons
                name="chevron-down"
                size={20}
                color={i === picks.length - 1 ? colors.textTertiary : colors.text}
              />
            </Pressable>
            <Pressable onPress={() => onRemove(p.id)} hitSlop={8}>
              <Ionicons name="close-circle" size={21} color={colors.red} />
            </Pressable>
          </View>
          <View style={styles.steppers}>
            <Stepper label="sets" value={p.sets} min={1} max={10} onChange={(v) => onSets(p.id, v)} />
            <Stepper label="reps" value={p.reps} min={1} max={30} onChange={(v) => onReps(p.id, v)} />
          </View>
        </GlassCard>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  index: {
    color: colors.textTertiary,
    fontSize: 15,
    fontWeight: '700',
    width: 16,
    textAlign: 'center',
  },
  steppers: { flexDirection: 'row', gap: 18, marginTop: spacing.md, marginLeft: 28 },
});
