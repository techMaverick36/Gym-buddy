import {
  ExperienceLevel,
  experienceLabels,
  experienceRank,
  PersonalRecord,
  Profile,
  WorkoutPlan,
} from '../types';

export type SuitabilityVerdict = 'suitable' | 'caution' | 'unsuitable';

export interface ProgramSuitability {
  verdict: SuitabilityVerdict;
  reasons: string[];
  recommendation?: WorkoutPlan;
}

/** Estimated one-rep max via the Epley formula. */
export const estimatedOneRepMax = (pr: PersonalRecord): number =>
  pr.weightKg * (1 + pr.reps / 30);

/**
 * Decides whether a program fits the user from age, training experience, and
 * demonstrated strength (estimated 1RM vs body weight). One tier above the
 * user's experience → caution; two tiers → unsuitable (softened to caution
 * when their PRs show they're stronger than their self-reported level).
 */
export function checkProgramSuitability(
  plan: WorkoutPlan,
  profile: Profile | null,
  prs: PersonalRecord[],
  catalogue: WorkoutPlan[],
): ProgramSuitability {
  const difficulty = plan.difficulty;
  if (!difficulty || difficulty === 'beginner') return { verdict: 'suitable', reasons: [] };

  const experience = profile?.experienceLevel ?? 'beginner';
  const age = profile?.age;
  const reasons: string[] = [];

  let gap = experienceRank[difficulty] - experienceRank[experience];

  const weightKg = profile?.weightKg;
  const strongLifter =
    !!weightKg && weightKg > 0 && prs.some((pr) => estimatedOneRepMax(pr) >= weightKg);
  if (gap >= 2 && strongLifter) {
    gap = 1;
    reasons.push(
      'Your lift records look strong, but this program assumes years of consistent training.',
    );
  }

  if (gap >= 1) {
    reasons.unshift(
      `This is ${difficulty === 'advanced' ? 'an advanced' : 'an intermediate'} program and your experience level is ${experienceLabels[experience].toLowerCase()}.`,
    );
  }

  if (difficulty === 'advanced' && age != null) {
    if (age < 16) {
      reasons.push('Advanced loading is not recommended under 16.');
      gap = Math.max(gap, 2);
    } else if (age > 65 && experience !== 'advanced') {
      reasons.push('Above 65, build up through an intermediate program first.');
      gap = Math.max(gap, 2);
    }
  }

  if (gap <= 0) return { verdict: 'suitable', reasons: [] };

  return {
    verdict: gap === 1 ? 'caution' : 'unsuitable',
    reasons,
    recommendation: recommend(catalogue, experience, plan),
  };
}

function recommend(
  catalogue: WorkoutPlan[],
  experience: ExperienceLevel,
  plan: WorkoutPlan,
): WorkoutPlan | undefined {
  const fits = (p: WorkoutPlan) =>
    p.id !== plan.id &&
    !p.isCustom &&
    experienceRank[p.difficulty ?? 'beginner'] <= experienceRank[experience];

  const candidates = catalogue.filter(fits);
  if (candidates.length === 0) return undefined;

  const sameGoal = candidates.find((p) => plan.goal && p.goal === plan.goal);
  if (sameGoal) return sameGoal;

  return [...candidates].sort(
    (a, b) =>
      experienceRank[b.difficulty ?? 'beginner'] - experienceRank[a.difficulty ?? 'beginner'],
  )[0];
}
