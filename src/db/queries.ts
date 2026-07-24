import { db } from "./db";
import type { Day, Habit } from "./types";

export function emptyDay(date: string): Day {
  return {
    date,
    habits: {},
    metric: null,
    proud: "",
    mattered: "",
    notProud: null,
    updatedAt: new Date().toISOString(),
  };
}

export async function getDay(date: string): Promise<Day> {
  const existing = await db.days.get(date);
  return existing ?? emptyDay(date);
}

export async function saveDay(day: Day): Promise<void> {
  await db.days.put({ ...day, updatedAt: new Date().toISOString() });
}

export async function getDaysInRange(startISO: string, endISO: string): Promise<Day[]> {
  return db.days.where("date").between(startISO, endISO, true, true).toArray();
}

export async function getActiveHabits(): Promise<Habit[]> {
  const all = await db.habits.toArray();
  return all.filter((h) => h.active).sort((a, b) => a.order - b.order);
}

export async function getAllHabitsOrdered(): Promise<Habit[]> {
  const all = await db.habits.toArray();
  return all.sort((a, b) => a.order - b.order);
}

export async function getLoggedDaysCountThisMonth(year: number, month: number): Promise<number> {
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const end = `${year}-${String(month).padStart(2, "0")}-31`;
  const days = await getDaysInRange(start, end);
  return days.filter((d) => hasAnyContent(d)).length;
}

export async function getEarliestLoggedDays(limit: number): Promise<Day[]> {
  const all = await db.days.orderBy("date").toArray();
  return all.filter(hasAnyContent).slice(0, limit);
}

export function hasAnyContent(day: Day): boolean {
  return (
    Object.values(day.habits).some(Boolean) ||
    day.metric !== null ||
    day.proud.trim() !== "" ||
    day.mattered.trim() !== "" ||
    (day.notProud !== null && day.notProud.trim() !== "")
  );
}
