import type { Day } from "../../db/types";

export type PageRow = {
  lineNumber: number;
  date: string;
  day: Day | undefined;
};
