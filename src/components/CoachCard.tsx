import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, type } from '../theme';
import { GlassCard } from './GlassCard';

/** The Kampala Gym Rat speaking — bolt avatar + message on glass. */
export function CoachCard({ message }: { message: string }) {
  return (
    <GlassCard>
      <View style={styles.row}>
        <View style={styles.avatar}>
          <Ionicons name="flash" size={20} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Coach</Text>
          <Text style={[type.subhead, { color: colors.text, lineHeight: 21 }]}>{message}</Text>
        </View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.primary, fontWeight: '700', fontSize: 13, marginBottom: 3 },
});
