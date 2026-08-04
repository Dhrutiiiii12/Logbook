import { useNavigate } from "react-router-dom";
import { LeftPage, LEFT_PAGE_WIDTH } from "../components/page/LeftPage";
import { RightPage, rightPageWidth } from "../components/page/RightPage";
import { BookSpread } from "../components/page/BookSpread";
import { BookFlip } from "../components/page/BookFlip";
import { buildExampleMonth } from "../lib/exampleMonth";
import { db } from "../db/db";
import { updateSettings } from "../hooks/useSettings";
import { PAGE_HEIGHT } from "../lib/pageTheme";

const STARTER_HABITS: { label: string; shortLabel: string }[] = [
  { label: "Morning run", shortLabel: "RUN" },
  { label: "Read", shortLabel: "READ" },
  { label: "Meditate", shortLabel: "MED" },
];

export function Onboarding() {
  const navigate = useNavigate();
  const example = buildExampleMonth();

  async function handleStart() {
    await Promise.all(
      STARTER_HABITS.map((h, i) =>
        db.habits.put({
          id: crypto.randomUUID(),
          label: h.label,
          shortLabel: h.shortLabel,
          order: i,
          active: true,
          createdAt: new Date().toISOString(),
        })
      )
    );
    await updateSettings({ onboardedAt: new Date().toISOString() });
    navigate("/", { replace: true });
  }

  return (
    <div className="min-h-dvh w-full bg-paper">
      <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-center px-5 pb-12 pt-10">
        <h1 className="text-center text-xl font-semibold text-ink">Logbook</h1>
        <p className="mx-auto mt-2 max-w-sm text-center text-sm text-ink/60">
          Thirty seconds a night. This is what a month looks like once it's full.
        </p>

        <div className="mt-8 hidden w-full overflow-x-auto md:block">
          <BookSpread
            heightClassName="h-[600px]"
            leftAspect={`${LEFT_PAGE_WIDTH} / ${PAGE_HEIGHT}`}
            rightAspect={`${rightPageWidth(example.habits.length)} / ${PAGE_HEIGHT}`}
            left={<LeftPage title={example.title} rows={example.rows} observations={example.observations} />}
            right={<RightPage title={example.title} rows={example.rows} habits={example.habits} />}
          />
        </div>

        <div className="mt-8 w-full md:hidden">
          <BookFlip
            leftAspect={`${LEFT_PAGE_WIDTH} / ${PAGE_HEIGHT}`}
            rightAspect={`${rightPageWidth(example.habits.length)} / ${PAGE_HEIGHT}`}
            left={<LeftPage title={example.title} rows={example.rows} observations={example.observations} />}
            right={<RightPage title={example.title} rows={example.rows} habits={example.habits} />}
          />
        </div>

        <p className="mx-auto mt-6 max-w-sm text-center text-xs text-ink/40">
          Every gap in the left column is honest — days you didn't write are just days you didn't write.
        </p>

        <button
          type="button"
          onClick={handleStart}
          className="mx-auto mt-8 rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper"
        >
          Start tonight
        </button>
      </div>
    </div>
  );
}
