import { Exercise } from '../types';

/**
 * The workout orientation — Spotter's differentiator. Before training a
 * workout, the user gets a brief on what each exercise builds and how the
 * body reacts to it, in the coach's voice.
 */

export interface MuscleScience {
  /** What training this area does for you. */
  builds: string;
  /** How the body responds in the hours/days after. */
  reaction: string;
  /** Rough recovery window before hitting it hard again. */
  recoveryHours: number;
}

const science: Record<string, MuscleScience> = {
  chest: {
    builds: 'Pressing power and the upper-body frame people notice first.',
    reaction:
      'Pec fibres get micro-tears; expect tightness for 24–48h while they rebuild thicker. A deep stretch under load (like flyes) drives extra growth.',
    recoveryHours: 48,
  },
  back: {
    builds: 'Pulling strength, posture, and the V-shape that makes waists look smaller.',
    reaction:
      'The lats and mid-back recover steadily over ~48h. Strong backs also protect your spine in every other lift — this is your insurance muscle.',
    recoveryHours: 48,
  },
  shoulders: {
    builds: 'The width of your silhouette. Delts make shirts fit differently.',
    reaction:
      'Delts are small and get blood fast — big pump, faster recovery (~36h). They take volume well but hate sloppy heavy swinging.',
    recoveryHours: 36,
  },
  quads: {
    builds: 'Raw leg drive — squatting, sprinting, climbing the Kampala hills.',
    reaction:
      "The body's biggest engine: training legs spikes hormones that help your WHOLE body grow. Expect real soreness for 48–72h — that's the rebuild.",
    recoveryHours: 72,
  },
  glutes: {
    builds: 'Hip power for every jump, sprint, and heavy pick-up.',
    reaction:
      'Glutes are strong and stubborn — they handle heavy loads and recover in ~48–72h. Squeeze at the top of each rep or they let the quads steal the work.',
    recoveryHours: 72,
  },
  hamstrings: {
    builds: 'Speed and the strength behind every deadlift and sprint.',
    reaction:
      'Hamstrings stretch under load, so they tear (and grow) more than most muscles — and feel it more too. Give them a full 72h before going heavy again.',
    recoveryHours: 72,
  },
  calves: {
    builds: 'Ankle drive and that finished-physique look.',
    reaction:
      'Calves work all day when you walk, so they recover fast (~24h) and need high reps and full stretches to be convinced to grow.',
    recoveryHours: 24,
  },
  biceps: {
    builds: 'Elbow flexion — the muscle everyone asks to see.',
    reaction:
      'Small muscle, quick pump, ~36h recovery. Control the lowering half of each rep — that is where most of the growth signal comes from.',
    recoveryHours: 36,
  },
  triceps: {
    builds: 'Two-thirds of your arm size and the lockout of every press.',
    reaction:
      'Triceps assist on all pressing days, so they get hidden volume. Full elbow extension with a squeeze; ~36h to recover.',
    recoveryHours: 36,
  },
  core: {
    builds: 'The corset that transfers power and protects your lower back.',
    reaction:
      'Core endurance recovers fast (~24h) and can be trained near-daily. A braced core makes every other lift in this app stronger.',
    recoveryHours: 24,
  },
  // Display-level tags used by custom exercises.
  legs: {
    builds: 'Lower-body power — the foundation of the whole physique.',
    reaction:
      'Big muscle groups mean a big systemic response: hormones, appetite, and deep 48–72h soreness. Legs pay the highest dividends.',
    recoveryHours: 72,
  },
  arms: {
    builds: 'Arm size and every grip-and-pull in daily life.',
    reaction: 'Fast pump, ~36h recovery — arms love controlled reps over heavy swinging.',
    recoveryHours: 36,
  },
};

/** Recovery window for a muscle tag (lowercase); 48h for unknown tags. */
export function muscleRecoveryHours(muscle: string): number {
  return science[muscle.toLowerCase()]?.recoveryHours ?? 48;
}

export interface ExerciseOrientation {
  /** 'compound' = multi-joint, big systemic effect; 'isolation' = targeted. */
  kind: 'compound' | 'isolation';
  kindNote: string;
  builds: string;
  reaction: string;
  recoveryHours: number;
}

export function orientExercise(exercise: Exercise): ExerciseOrientation {
  const primary = exercise.muscleGroups[0]?.toLowerCase() ?? 'core';
  const info = science[primary] ?? science.core;
  const compound = exercise.muscleGroups.length >= 2;
  return {
    kind: compound ? 'compound' : 'isolation',
    kindNote: compound
      ? `Compound — works ${exercise.muscleGroups.join(', ')} together. More muscle per rep, bigger hormone response.`
      : `Isolation — laser-focused on the ${primary}. Perfect for bringing up a lagging area.`,
    builds: info.builds,
    reaction: info.reaction,
    recoveryHours: info.recoveryHours,
  };
}

/** Coach's framing for the orientation page. */
export const orientationIntro = (workoutName: string) =>
  `Before you touch the iron, mukwano — know your weapons. Here's what ${workoutName} does to your body and why it works.`;

/** The Spotter principle shown at the bottom of every orientation. */
export const spotterPrinciple =
  'The Gym Buddy way: beat your last session by a little — one more rep, 2.5 more kg, or one less minute of rest. Muscles grow from small, repeated wins. Tukola!';
