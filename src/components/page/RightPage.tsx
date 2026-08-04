import { useId } from "react";
import type { Habit } from "../../db/types";
import type { PageRow } from "./types";
import { HandDrawnX } from "./HandDrawnX";
import { FONT_MONO, INK, INK_FAINT, INK_MID, PAGE_HEADER_BOTTOM, PAGE_HEIGHT, PAPER } from "../../lib/pageTheme";

export type RightPageProps = {
  title: string;
  rows: PageRow[];
  habits: Habit[];
  editableDates?: Set<string>;
  onToggleHabit?: (date: string, habitId: string) => void;
};

export const RIGHT_PAGE_MARGIN = 56;
export const RIGHT_CELL_WIDTH = 70;
const FOOTER_TOP_OFFSET = 60;
const HEADER_ROTATION = -60;

export function rightPageWidth(habitCount: number): number {
  return RIGHT_PAGE_MARGIN * 2 + 40 + Math.max(habitCount, 1) * RIGHT_CELL_WIDTH;
}

export function RightPage({ title, rows, habits, editableDates, onToggleHabit }: RightPageProps) {
  const grainId = useId();
  const pageWidth = rightPageWidth(habits.length);
  const bodyTop = PAGE_HEADER_BOTTOM;
  const bodyBottom = PAGE_HEIGHT - FOOTER_TOP_OFFSET;
  const bodyHeight = bodyBottom - bodyTop;
  const rowHeight = bodyHeight / rows.length;

  const gridX0 = RIGHT_PAGE_MARGIN + 40;
  const gridWidth = Math.max(habits.length, 1) * RIGHT_CELL_WIDTH;
  const gridX1 = gridX0 + gridWidth;

  const isEditable = (date: string) => editableDates?.has(date) ?? false;

  const totals = habits.map((h) => ({
    habit: h,
    done: rows.filter((r) => r.day?.habits[h.id]).length,
  }));

  return (
    <svg
      viewBox={`0 0 ${pageWidth} ${PAGE_HEIGHT}`}
      xmlns="http://www.w3.org/2000/svg"
      className="block h-full w-full"
      role="img"
      aria-label={`${title} habits`}
    >
      <defs>
        <filter id={grainId} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.035 0" />
        </filter>
      </defs>

      <rect x={0} y={0} width={pageWidth} height={PAGE_HEIGHT} fill={PAPER} />
      <rect x={0} y={0} width={pageWidth} height={PAGE_HEIGHT} filter={`url(#${grainId})`} />

      {/* Ruled grid, faint — horizontal per day row, vertical per habit column */}
      {rows.map((row, i) => {
        const y = bodyTop + (i + 1) * rowHeight;
        return <line key={row.date} x1={RIGHT_PAGE_MARGIN} x2={gridX1} y1={y} y2={y} stroke={INK_FAINT} strokeWidth={1} />;
      })}
      {Array.from({ length: habits.length + 1 }, (_, i) => {
        const x = gridX0 + i * RIGHT_CELL_WIDTH;
        return <line key={i} x1={x} x2={x} y1={bodyTop - 10} y2={bodyBottom} stroke={INK_FAINT} strokeWidth={1} />;
      })}

      <text x={RIGHT_PAGE_MARGIN} y={50} fontFamily={FONT_MONO} fontSize={14} fill={INK_MID}>
        {title.toUpperCase()}
      </text>
      <text x={RIGHT_PAGE_MARGIN} y={112} fontFamily={FONT_MONO} fontSize={28} fontWeight={600} fill={INK}>
        Habits
      </text>

      {/* Habit column headers, rotated — kept well clear of the title above */}
      {habits.map((habit, i) => {
        const x = gridX0 + i * RIGHT_CELL_WIDTH + RIGHT_CELL_WIDTH / 2;
        const y = bodyTop - 16;
        return (
          <text
            key={habit.id}
            x={x}
            y={y}
            transform={`rotate(${HEADER_ROTATION} ${x} ${y})`}
            textAnchor="start"
            fontFamily={FONT_MONO}
            fontSize={13}
            fill={INK_MID}
          >
            {habit.shortLabel}
          </text>
        );
      })}

      {/* Day numbers */}
      {rows.map((row, i) => {
        const ruleY = bodyTop + (i + 1) * rowHeight;
        return (
          <text key={row.date} x={RIGHT_PAGE_MARGIN} y={ruleY - 6} fontFamily={FONT_MONO} fontSize={13} fill={INK_MID}>
            {row.lineNumber}
          </text>
        );
      })}

      {/* Grid cells: tap to toggle, hand-drawn X when done */}
      {rows.map((row, i) => {
        const rowTopY = bodyTop + i * rowHeight;
        const rowCenterY = rowTopY + rowHeight / 2;
        const editable = isEditable(row.date);
        return habits.map((habit, hi) => {
          const cellX = gridX0 + hi * RIGHT_CELL_WIDTH;
          const checked = !!row.day?.habits[habit.id];
          const size = Math.min(RIGHT_CELL_WIDTH, rowHeight) * 0.55;
          return (
            <g
              key={`${row.date}:${habit.id}`}
              onClick={editable ? () => onToggleHabit?.(row.date, habit.id) : undefined}
              style={editable ? { cursor: "pointer" } : undefined}
            >
              {editable && (
                <rect x={cellX} y={rowTopY} width={RIGHT_CELL_WIDTH} height={rowHeight} fill={INK} fillOpacity={0.03} />
              )}
              {checked && (
                <HandDrawnX
                  x={cellX + (RIGHT_CELL_WIDTH - size) / 2}
                  y={rowCenterY - size / 2}
                  size={size}
                  seedKey={`${row.date}:${habit.id}`}
                />
              )}
            </g>
          );
        });
      })}

      {habits.length === 0 && (
        <text x={RIGHT_PAGE_MARGIN} y={bodyTop + 40} fontFamily={FONT_MONO} fontSize={16} fill={INK_FAINT}>
          No habits yet — add some in Settings.
        </text>
      )}

      {/* Footer: totals, centered under each column */}
      <g fontFamily={FONT_MONO} fontSize={13} fill={INK_MID} textAnchor="middle">
        {totals.map((t, i) => (
          <text key={t.habit.id} x={gridX0 + i * RIGHT_CELL_WIDTH + RIGHT_CELL_WIDTH / 2} y={bodyBottom + 26}>
            {t.done}/{rows.length}
          </text>
        ))}
      </g>
    </svg>
  );
}
