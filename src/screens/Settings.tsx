import { useState } from "react";
import { useActiveHabits, useAllHabits, addHabit, archiveHabit, restoreHabit } from "../hooks/useHabits";
import { useSettings, updateSettings } from "../hooks/useSettings";
import { MAX_ACTIVE_HABITS } from "../db/types";
import { requestNotificationPermission } from "../lib/notifications";
import { storageMode } from "../db/db";

export function Settings() {
  const activeHabits = useActiveHabits();
  const allHabits = useAllHabits();
  const archivedHabits = allHabits.filter((h) => !h.active);
  const settings = useSettings();

  const [newLabel, setNewLabel] = useState("");
  const [newShort, setNewShort] = useState("");
  const [shortTouched, setShortTouched] = useState(false);
  const [habitError, setHabitError] = useState<string | null>(null);

  const atCap = activeHabits.length >= MAX_ACTIVE_HABITS;

  function deriveShortLabel(label: string): string {
    return label.trim().split(/\s+/)[0]?.slice(0, 10).toUpperCase() ?? "";
  }

  function handleLabelChange(value: string) {
    setNewLabel(value);
    if (!shortTouched) setNewShort(deriveShortLabel(value));
  }

  async function handleAddHabit(e: React.FormEvent) {
    e.preventDefault();
    setHabitError(null);
    if (!newLabel.trim()) {
      setHabitError("Give the habit a name first.");
      return;
    }
    const shortLabel = newShort.trim() || deriveShortLabel(newLabel);
    if (!shortLabel) {
      setHabitError("That name needs at least one letter for the grid label.");
      return;
    }
    try {
      await addHabit(newLabel, shortLabel);
      setNewLabel("");
      setNewShort("");
      setShortTouched(false);
    } catch (err) {
      setHabitError(err instanceof Error ? err.message : "Could not add habit.");
    }
  }

  async function handleRestore(id: string) {
    setHabitError(null);
    try {
      await restoreHabit(id);
    } catch (err) {
      setHabitError(err instanceof Error ? err.message : "Could not restore habit.");
    }
  }

  async function handleReminderToggle(enabled: boolean) {
    if (enabled) {
      const granted = await requestNotificationPermission();
      if (!granted) return;
    }
    updateSettings({ reminderEnabled: enabled });
  }

  return (
    <div className="min-h-dvh w-full bg-paper">
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-10 px-5 pb-28 pt-8">
        <div>
          <h1 className="text-lg font-semibold text-ink">Logbook</h1>
          <p className="text-sm text-ink/50">Settings</p>
        </div>

        {storageMode === "memory" && (
          <p className="rounded-md border border-accent/30 bg-accent/5 px-3 py-2 text-xs text-accent">
            Local storage is blocked in this browser profile, so nothing will be saved after this tab
            closes. Try a regular, unmanaged browser profile to keep your entries.
          </p>
        )}

        <section>
          <h2 className="mb-3 text-sm font-medium text-ink/70">
            Habits ({activeHabits.length}/{MAX_ACTIVE_HABITS})
          </h2>
          <ul className="mb-4 flex flex-col gap-2">
            {activeHabits.map((habit) => (
              <li
                key={habit.id}
                className="flex items-center justify-between rounded-md border border-ink/15 px-3 py-2.5"
              >
                <div>
                  <p className="text-sm text-ink">{habit.label}</p>
                  <p className="text-xs text-ink/40">{habit.shortLabel}</p>
                </div>
                <button
                  type="button"
                  onClick={() => archiveHabit(habit.id)}
                  className="text-xs text-ink/50 underline decoration-ink/20 underline-offset-4 hover:text-accent"
                >
                  Archive
                </button>
              </li>
            ))}
            {activeHabits.length === 0 && <li className="text-sm text-ink/40">No active habits yet.</li>}
          </ul>

          {!atCap ? (
            <form onSubmit={handleAddHabit} className="flex flex-col gap-2">
              <input
                type="text"
                placeholder="Habit name (e.g. Morning run)"
                value={newLabel}
                onChange={(e) => handleLabelChange(e.target.value)}
                className="rounded-md border border-ink/15 bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink/30 focus-visible:border-accent"
              />
              <input
                type="text"
                placeholder="Grid label, max 10 chars (e.g. RUN)"
                value={newShort}
                maxLength={10}
                onChange={(e) => {
                  setShortTouched(true);
                  setNewShort(e.target.value);
                }}
                className="rounded-md border border-ink/15 bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink/30 focus-visible:border-accent"
              />
              <button
                type="submit"
                className="self-start rounded-full border border-ink px-4 py-2 text-sm font-medium text-ink"
              >
                Add habit
              </button>
              {habitError && <p className="text-xs text-accent">{habitError}</p>}
            </form>
          ) : (
            <p className="text-xs text-ink/40">
              You're at the {MAX_ACTIVE_HABITS}-habit limit. Archive one to add another.
            </p>
          )}

          {archivedHabits.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-2 text-xs font-medium text-ink/50">Archived</h3>
              <ul className="flex flex-col gap-2">
                {archivedHabits.map((habit) => (
                  <li
                    key={habit.id}
                    className="flex items-center justify-between rounded-md border border-ink/10 px-3 py-2.5 opacity-60"
                  >
                    <p className="text-sm text-ink">{habit.label}</p>
                    <button
                      type="button"
                      disabled={atCap}
                      onClick={() => handleRestore(habit.id)}
                      className="text-xs text-ink/50 underline decoration-ink/20 underline-offset-4 hover:text-ink disabled:opacity-30"
                    >
                      Restore
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-sm font-medium text-ink/70">Nightly reminder</h2>
          <div className="flex items-center justify-between rounded-md border border-ink/15 px-3 py-2.5">
            <label htmlFor="reminder-toggle" className="text-sm text-ink">
              Remind me
            </label>
            <input
              id="reminder-toggle"
              type="checkbox"
              checked={settings.reminderEnabled}
              onChange={(e) => handleReminderToggle(e.target.checked)}
              className="h-5 w-5 accent-ink"
            />
          </div>
          <input
            type="time"
            value={settings.reminderTime}
            disabled={!settings.reminderEnabled}
            onChange={(e) => updateSettings({ reminderTime: e.target.value })}
            className="mt-2 w-full rounded-md border border-ink/15 bg-paper px-3 py-2.5 text-sm text-ink disabled:opacity-40 focus-visible:border-accent"
          />
        </section>
      </div>
    </div>
  );
}
