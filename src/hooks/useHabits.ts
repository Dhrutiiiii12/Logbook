import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import type { Habit } from "../db/types";
import { MAX_ACTIVE_HABITS } from "../db/types";

export function useActiveHabits(): Habit[] {
  const habits = useLiveQuery(() => db.habits.toArray(), []);
  return (habits ?? []).filter((h) => h.active).sort((a, b) => a.order - b.order);
}

export function useAllHabits(): Habit[] {
  const habits = useLiveQuery(() => db.habits.toArray(), []);
  return (habits ?? []).sort((a, b) => a.order - b.order);
}

export async function addHabit(label: string, shortLabel: string): Promise<void> {
  const all = await db.habits.toArray();
  const activeCount = all.filter((h) => h.active).length;
  if (activeCount >= MAX_ACTIVE_HABITS) {
    throw new Error(`You can have at most ${MAX_ACTIVE_HABITS} active habits.`);
  }
  const maxOrder = all.reduce((m, h) => Math.max(m, h.order), -1);
  await db.habits.put({
    id: crypto.randomUUID(),
    label: label.trim(),
    shortLabel: shortLabel.trim().slice(0, 10).toUpperCase(),
    order: maxOrder + 1,
    active: true,
    createdAt: new Date().toISOString(),
  });
}

export async function updateHabit(id: string, patch: Partial<Habit>): Promise<void> {
  const habit = await db.habits.get(id);
  if (!habit) return;
  await db.habits.put({ ...habit, ...patch });
}

export async function archiveHabit(id: string): Promise<void> {
  await updateHabit(id, { active: false });
}

export async function restoreHabit(id: string): Promise<void> {
  const all = await db.habits.toArray();
  const activeCount = all.filter((h) => h.active).length;
  if (activeCount >= MAX_ACTIVE_HABITS) {
    throw new Error(`You can have at most ${MAX_ACTIVE_HABITS} active habits.`);
  }
  await updateHabit(id, { active: true });
}

export async function reorderHabits(orderedIds: string[]): Promise<void> {
  await Promise.all(orderedIds.map((id, i) => updateHabit(id, { order: i })));
}
