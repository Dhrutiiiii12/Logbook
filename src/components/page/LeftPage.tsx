import { useId } from "react";
import type { PageRow } from "./types";
import { JitteredText } from "./JitteredText";
import { wrapText } from "../../lib/wrapText";
import { buildDayGist } from "../../lib/dayGist";
import { FONT_HAND, FONT_MONO, INK, INK_MID, INK_FAINT, PAGE_HEADER_BOTTOM, PAGE_HEIGHT, PAPER } from "../../lib/pageTheme";

export type LeftPageProps = {
  title: string;
  rows: PageRow[];
  observations?: string[];
  editableDates?: Set<string>;
  onSelectDate?: (date: string) => void;
};

export const LEFT_PAGE_WIDTH = 1000;

const MARGIN = 56;
const FOOTER_TOP = PAGE_HEIGHT - 140;
const BODY_BOTTOM = FOOTER_TOP - 20;

export function LeftPage({ title, rows, observations = [], editableDates, onSelectDate }: LeftPageProps) {
  const grainId = useId();
  const bodyTop = PAGE_HEADER_BOTTOM;
  const bodyHeight = BODY_BOTTOM - bodyTop;
  const rowHeight = bodyHeight / rows.length;
  const contentRight = LEFT_PAGE_WIDTH - MARGIN;

  const isEditable = (date: string) => editableDates?.has(date) ?? false;

  return (
    <svg
      viewBox={`0 0 ${LEFT_PAGE_WIDTH} ${PAGE_HEIGHT}`}
      xmlns="http://www.w3.org/2000/svg"
      className="block h-full w-full"
      role="img"
      aria-label={`${title} journal entries`}
    >
      <defs>
        <filter id={grainId} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.035 0" />
        </filter>
      </defs>

      <rect x={0} y={0} width={LEFT_PAGE_WIDTH} height={PAGE_HEIGHT} fill={PAPER} />
      <rect x={0} y={0} width={LEFT_PAGE_WIDTH} height={PAGE_HEIGHT} filter={`url(#${grainId})`} />

      {rows.map((row, i) => {
        const y = bodyTop + (i + 1) * rowHeight;
        return <line key={row.date} x1={MARGIN} x2={contentRight} y1={y} y2={y} stroke={INK_FAINT} strokeWidth={1} />;
      })}

      <text x={MARGIN} y={50} fontFamily={FONT_MONO} fontSize={14} fill={INK_MID}>
        {title.toUpperCase()}
      </text>
      <JitteredText x={MARGIN} y={190} seedKey={`${title}:leftheader`} fill={INK} fontSize={56}>
        The gist
      </JitteredText>

      {rows.map((row, i) => {
        const ruleY = bodyTop + (i + 1) * rowHeight;
        const rowTopY = bodyTop + i * rowHeight;
        const gist = buildDayGist(row.day);
        const editable = isEditable(row.date);
        return (
          <g
            key={row.date}
            onClick={editable ? () => onSelectDate?.(row.date) : undefined}
            style={editable ? { cursor: "pointer" } : undefined}
          >
            {editable && (
              <rect x={MARGIN - 10} y={rowTopY} width={contentRight - MARGIN + 10} height={rowHeight} fill={INK} fillOpacity={0.03} />
            )}
            <text x={MARGIN} y={ruleY - 6} fontFamily={FONT_MONO} fontSize={13} fill={INK_MID}>
              {row.lineNumber}
            </text>
            {gist ? (
              <JitteredText
                x={MARGIN + 32}
                y={ruleY - 8}
                seedKey={row.date}
                fill={INK}
                fontSize={Math.min(26, rowHeight * 0.6)}
                maxWidth={contentRight - (MARGIN + 32) - 8}
              >
                {gist}
              </JitteredText>
            ) : (
              editable && (
                <text x={MARGIN + 32} y={ruleY - 8} fontFamily={FONT_MONO} fontSize={13} fill={INK_FAINT}>
                  tap to write
                </text>
              )
            )}
          </g>
        );
      })}

      {observations.length > 0 && (
        <g fontFamily={FONT_HAND} fill={INK} fontSize={19}>
          {observations.flatMap((obs, oi) =>
            wrapText(obs, 82).map((line, li) => (
              <text key={`${oi}:${li}`} x={MARGIN} y={FOOTER_TOP + 30 + oi * 50 + li * 25}>
                {line}
              </text>
            ))
          )}
        </g>
      )}
    </svg>
  );
}
