import Dexie, { type Table } from "dexie";
import type { Day, Habit, Settings } from "./types";
import { resolveStorageBackend, type StorageBackend } from "./backend";

class LogbookDB extends Dexie {
  habits!: Table<Habit, string>;
  days!: Table<Day, string>;
  settings!: Table<Settings, string>;

  constructor(backend: StorageBackend) {
    super("logbook", { indexedDB: backend.indexedDB, IDBKeyRange: backend.IDBKeyRange });
    this.version(1).stores({
      habits: "id, order",
      days: "date",
      settings: "id",
    });
  }
}

// Populated by initializeDb() before the app renders. ES module bindings
// are live, so every `import { db }` elsewhere sees this once it's set.
export let db: LogbookDB;
export let storageMode: StorageBackend["mode"] = "real";

export async function initializeDb(): Promise<void> {
  const backend = await resolveStorageBackend();
  storageMode = backend.mode;
  db = new LogbookDB(backend);
  // Guarantee a settings row exists before the app renders. Otherwise
  // `useLiveQuery(() => db.settings.get("settings"))` resolves to
  // `undefined` on a fresh install — indistinguishable from "still
  // loading" — and the app would appear stuck forever.
  await getSettings();
}

export const DEFAULT_SETTINGS: Settings = {
  id: "settings",
  reminderTime: "23:00",
  reminderEnabled: false,
  onboardedAt: null,
  day7MiniPageShown: false,
};

export async function getSettings(): Promise<Settings> {
  const existing = await db.settings.get("settings");
  if (existing) return existing;
  await db.settings.put(DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}
