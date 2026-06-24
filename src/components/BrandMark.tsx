import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, type } from '../theme';

/**
 * The centered welcome atop the auth screens: a glowing Gym Buddy badge, the
 * warm headline, and one friendly sub-line. One place for the brand so login
 * and signup never drift apart.
 */
export function AuthHero({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={[colors.primary, colors.blue]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.badge}
      >
        <Ionicons name="barbell" size={32} color="#fff" />
      </LinearGradient>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginBottom: 36 },
  badge: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.55,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  title: {
    ...type.largeTitle,
    textAlign: 'center',
    marginTop: 22,
    paddingHorizontal: 12,
  },
  subtitle: {
    ...type.subhead,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 21,
    paddingHorizontal: 16,
  },
});
