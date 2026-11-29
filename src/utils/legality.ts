/** The eight question keys, in the order the location page renders them. */
export const RECREATIONAL_KEYS = [
  'RECREATIONAL',
  'RECREATIONAL_STORE',
  'RECREATIONAL_GROW',
  'RECREATIONAL_PUBLIC',
  'RECREATIONAL_ONSITE',
] as const;
export const MEDICAL_KEYS = [
  'MEDICAL',
  'MEDICAL_STORE',
  'MEDICAL_GROW',
] as const;

export type AnswerKey =
  (typeof RECREATIONAL_KEYS)[number] | (typeof MEDICAL_KEYS)[number];

export type Answers = Record<AnswerKey, unknown>;

const yes = (v: unknown) => v?.toString().toLowerCase() === 'yes';

/**
 * Calculates the legality rating (0–100) of a location from its answers.
 * RECREATIONAL yes → 80 (+10 store, +10 grow); else MEDICAL yes → 30 (+10, +10).
 */
export const calculateLegality = (answers: Answers): number => {
  if (yes(answers.RECREATIONAL)) {
    return (
      80 +
      (yes(answers.RECREATIONAL_STORE) ? 10 : 0) +
      (yes(answers.RECREATIONAL_GROW) ? 10 : 0)
    );
  }
  if (yes(answers.MEDICAL)) {
    return (
      30 +
      (yes(answers.MEDICAL_STORE) ? 10 : 0) +
      (yes(answers.MEDICAL_GROW) ? 10 : 0)
    );
  }
  return 0;
};
