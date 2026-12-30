import { isWing } from "@/lib/art";
import { runs } from "@/lib/pixels";

// The wings alone, or everything but the wings.
export const pick = (rows: string[], wing: boolean, test = isWing) => rows.map((row, y) => [...row].map((c, x) => (test(x, y) === wing ? c : ".")).join(""));

// A hidden moth's blocks, in the color of the text around them. The black under the darker red
// keeps what lies behind from showing through.
export const Ink = ({ rows }: { rows: string[] }) => (
  <>
    <path d={runs(rows, "4")} fill="currentColor" />
    <path d={runs(rows, "2")} fill="#020000" />
    <path d={runs(rows, "2")} fill="currentColor" opacity=".62" />
    <path d={runs(rows, "o")} fill="#020000" />
  </>
);
