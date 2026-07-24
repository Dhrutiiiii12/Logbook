import { LeftPage, LEFT_PAGE_WIDTH } from "./page/LeftPage";
import { useDay7MiniPage } from "../hooks/useDay7MiniPage";
import { updateSettings } from "../hooks/useSettings";
import { PAGE_HEIGHT } from "../lib/pageTheme";

export function Day7MiniPageModal() {
  const { eligible, rows } = useDay7MiniPage();

  if (!eligible) return null;

  function dismiss() {
    updateSettings({ day7MiniPageShown: true });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4 backdrop-blur-sm">
      <div className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-lg bg-paper p-5 shadow-xl">
        <p className="mb-1 text-center text-sm font-medium text-ink">Seven days in</p>
        <p className="mb-4 text-center text-xs text-ink/50">Here's what you've built so far.</p>
        <div
          className="mx-auto h-[50vh] max-h-[420px] overflow-hidden rounded-sm border border-ink/10"
          style={{ aspectRatio: `${LEFT_PAGE_WIDTH} / ${PAGE_HEIGHT}` }}
        >
          <LeftPage title="Day 7" rows={rows} />
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="mx-auto mt-5 block rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper"
        >
          Keep going
        </button>
      </div>
    </div>
  );
}
