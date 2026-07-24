import { useLiveQuery } from "dexie-react-hooks";
import { db, DEFAULT_SETTINGS } from "../db/db";
import type { Settings } from "../db/types";

export function useSettings(): Settings {
  const settings = useLiveQuery(() => db.settings.get("settings"), []);
  return settings ?? DEFAULT_SETTINGS;
}

export async function updateSettings(patch: Partial<Settings>): Promise<void> {
  const current = (await db.settings.get("settings")) ?? DEFAULT_SETTINGS;
  await db.settings.put({ ...current, ...patch });
}
