import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Notification preferences. Stored now so they're respected the moment real
 * push delivery is wired (dev build); the toggles are the user's contract.
 */
export interface NotificationPrefs {
  coachMessages: boolean;
  workoutReminders: boolean;
  streakAlerts: boolean;
  milestones: boolean;
}

interface SettingsState {
  notifications: NotificationPrefs;
  setNotification: (key: keyof NotificationPrefs, value: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      notifications: {
        coachMessages: true,
        workoutReminders: true,
        streakAlerts: true,
        milestones: true,
      },
      setNotification: (key, value) =>
        set((s) => ({ notifications: { ...s.notifications, [key]: value } })),
    }),
    { name: 'spotter-settings', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
