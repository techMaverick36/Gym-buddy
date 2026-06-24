import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ChipRow } from '@/components/Bits';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { exerciseMatchesGroup, muscleGroupNames } from '@/logic/muscleGroups';
import { useExerciseLibrary } from '@/stores/program';
import { colors, radius, spacing, type } from '@/theme';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Searchable exercise library with a muscle-group filter. */
export default function Exercises() {
  const router = useRouter();
  const library = useExerciseLibrary();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const results = library.filter(
    (e) =>
      (filter === 'All' || exerciseMatchesGroup(e, filter)) &&
      (query === '' || e.name.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        title="Exercises"
        right={
          <Pressable onPress={() => router.push('/train/new-exercise')} hitSlop={12}>
            <Ionicons name="add-circle" size={28} color={colors.primary} />
          </Pressable>
        }
      />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 48 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Search ── */}
        <View style={styles.search}>
          <Ionicons name="search" size={17} color={colors.textTertiary} />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search exercises"
            placeholderTextColor={colors.textTertiary}
            autoCorrect={false}
            returnKeyType="search"
          />
          {query !== '' && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={17} color={colors.textTertiary} />
            </Pressable>
          )}
        </View>

        <View style={{ marginBottom: spacing.lg }}>
          <ChipRow options={['All', ...muscleGroupNames]} selected={filter} onSelect={setFilter} />
        </View>

        {results.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="search" size={40} color={colors.textTertiary} />
            <Text style={[type.headline, { marginTop: 14 }]}>No exercises found</Text>
            <Text style={[type.footnote, { marginTop: 4 }]}>
              Try a different search or muscle group.
            </Text>
          </View>
        ) : (
          results.map((exercise) => (
            <View key={exercise.id} style={{ marginBottom: 10 }}>
              <GlassCard onPress={() => router.push(`/train/exercise/${exercise.id}`)}>
                <View style={styles.row}>
                  <View style={styles.icon}>
                    <Ionicons
                      name={exercise.isCustom ? 'construct-outline' : 'barbell-outline'}
                      size={20}
                      color={colors.text}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={type.headline}>{exercise.name}</Text>
                    <Text style={[type.footnote, { marginTop: 2 }]}>
                      {exercise.muscleGroups.map(cap).join(' · ')}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                </View>
              </GlassCard>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.control,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: spacing.md,
  },
  searchInput: { flex: 1, fontSize: 16, color: colors.text, padding: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { alignItems: 'center', paddingVertical: 64 },
});
