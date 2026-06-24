import { Streak } from '../types';

/** The Kampala Gym Rat — behaviorally-triggered messages (English + Luganda). */
export type CoachTrigger =
  | 'new_user'
  | 'workout_completed'
  | 'missed_workout'
  | 'streak_3'
  | 'streak_7'
  | 'streak_30'
  | 'new_pr'
  | 'long_absence';

const variations: Record<CoachTrigger, string[]> = {
  new_user: [
    'Welcome to Gym Buddy, boss! We start light, we finish strong. Tugende! 💪',
    'Eh, new blood! By the time we finish, Kampala will know your name.',
  ],
  workout_completed: [
    'Session done! You just paid your gym tax for today. Respect.',
    "That's it boss — sweat now, shine later. Well done!",
    'Tukola! Session logged, mukwano — rest well and come back stronger.',
  ],
  missed_workout: [
    "Eh boss, today's workout missed you. Tomorrow we settle the debt.",
    "The iron was asking for you. Don't leave it lonely again 👀",
  ],
  streak_3: [
    "3 days straight! You're building a habit harder than Kampala traffic.",
    'Three in a row, boss. The momentum is real now!',
  ],
  streak_7: [
    "One full week! You're more consistent than load-shedding, and that's saying something 😅",
    "7 days! That's not luck, that's discipline. Keep cooking.",
  ],
  streak_30: [
    '30 DAYS. Boss, you are officially a machine. Kampala salutes you 🫡',
    "A whole month! You've earned every gram of that progress.",
  ],
  new_pr: [
    "NEW PR! You're carrying weight like a boda carries passengers — fearless 💪",
    "Personal best, boss! The bar didn't stand a chance.",
  ],
  long_absence: [
    "Long time boss! The gym kept your spot warm. Let's get back to work.",
    'We missed you! No shame — every champion takes a detour. Tugende again.',
  ],
};

export function coachLine(trigger: CoachTrigger): string {
  const options = variations[trigger];
  return options[Math.floor(Math.random() * options.length)];
}

/** The contextual trigger for the home screen (mirrors the backend logic). */
export function dashboardTrigger(streak: Streak, completedToday: boolean): CoachTrigger {
  if (streak.current === 0) return 'new_user';
  if (completedToday) return 'workout_completed';
  if (streak.current >= 3) return 'streak_3';
  return 'workout_completed';
}
