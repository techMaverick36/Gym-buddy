import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { useProfileStore } from '@/stores/profile';
import { colors } from '@/theme';

/** Animated splash: logo pop + tagline, then on to login (or straight home). */
export default function Splash() {
  const router = useRouter();
  const scale = useRef(new Animated.Value(0.7)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const textFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 5 }),
        Animated.timing(fade, { toValue: 1, duration: 350, useNativeDriver: true }),
      ]),
      Animated.timing(textFade, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      const { signedIn, onboarded } = useProfileStore.getState();
      if (signedIn && onboarded) router.replace('/(tabs)');
      else if (signedIn) router.replace('/onboarding/name');
      else router.replace('/login');
    }, 1800);
    return () => clearTimeout(timer);
  }, [fade, router, scale, textFade]);

  return (
    <View style={styles.root}>
      <View style={styles.glow} />
      <Animated.View style={[styles.logo, { opacity: fade, transform: [{ scale }] }]}>
        <Ionicons name="barbell" size={46} color="#fff" />
      </Animated.View>
      <Animated.View style={{ opacity: textFade, alignItems: 'center' }}>
        <Text style={styles.wordmark} numberOfLines={1}>GYM BUDDY</Text>
        <Text style={styles.tagline}>Train smarter. Stay consistent.</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 26,
  },
  glow: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: colors.primary,
    opacity: 0.14,
    transform: [{ scale: 1.2 }],
  },
  logo: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.5,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 8 },
  },
  wordmark: { color: '#fff', fontSize: 38, fontWeight: '900', letterSpacing: 4 },
  tagline: { color: colors.textSecondary, fontSize: 14, marginTop: 8 },
});
