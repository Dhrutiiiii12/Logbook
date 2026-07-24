import type { Day, Habit } from "../db/types";

export type Observation = {
  habitId: string;
  text: string;
};

function hasNotProud(day: Day): boolean {
  return typeof day.notProud === "string" && day.notProud.trim().length > 0;
}

/**
 * Surfaces at most two descriptive (never causal) observations per month.
 * For each habit, compares the rate of logged "not proud" entries on days
 * the habit was skipped vs. days it was completed. Only fires when the
 * skip-day rate is at least 2x the done-day rate and there are at least
 * 6 skip-days — otherwise thirty data points can't support the claim.
 */
export function computeObservations(days: Day[], habits: Habit[]): Observation[] {
  type Tally = { habit: Habit; doneDays: number; doneWithNotProud: number; skipDays: number; skipWithNotProud: number };

  const tallies = new Map<string, Tally>();
  for (const habit of habits) {
    tallies.set(habit.id, { habit, doneDays: 0, doneWithNotProud: 0, skipDays: 0, skipWithNotProud: 0 });
  }

  for (const day of days) {
    const flagged = hasNotProud(day);
    for (const habit of habits) {
      const tally = tallies.get(habit.id)!;
      if (day.habits[habit.id]) {
        tally.doneDays++;
        if (flagged) tally.doneWithNotProud++;
      } else {
        tally.skipDays++;
        if (flagged) tally.skipWithNotProud++;
      }
    }
  }

  const candidates: (Observation & { strength: number })[] = [];

  for (const tally of tallies.values()) {
    if (tally.skipDays < 6 || tally.skipWithNotProud === 0) continue;
    const doneRate = tally.doneDays > 0 ? tally.doneWithNotProud / tally.doneDays : 0;
    const skipRate = tally.skipWithNotProud / tally.skipDays;
    if (skipRate < doneRate * 2) continue;

    candidates.push({
      habitId: tally.habit.id,
      text: `Of the ${tally.skipDays} days you skipped ${tally.habit.label}, you logged something you weren't proud of on ${tally.skipWithNotProud}.`,
      strength: skipRate - doneRate,
    });
  }

  candidates.sort((a, b) => b.strength - a.strength);
  return candidates.slice(0, 2).map(({ habitId, text }) => ({ habitId, text }));
}
