import { Ink } from "@/components/door/MothInk";
import { mothRows } from "@/lib/art";
import { runs } from "@/lib/pixels";
import HiddenMoth from "./HiddenMoth";

const BLOCK = 8;
// dead and taped down, so it never moves and its letter always shows
const moth = mothRows("G");
const unmarked = mothRows();

// A strip of tape, 13 by 7 blocks, rising to the right with torn ends. Ported from the mockup.
const top = (x: number) => 3 - Math.floor((x - 1) / 4);
const on = (x: number, y: number) =>
  x > 0 && x < 12 && y >= top(x) && y < top(x) + 3 && !((x === 1 || x === 11) && (y - top(x)) % 2);
const tape = Array.from({ length: 7 }, (_, y) =>
  Array.from({ length: 13 }, (_, x) => {
    if (on(x, y)) return y === top(x) ? "3" : "2";
    return on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1) ? "o" : ".";
  }).join(""),
);

const Dead = ({ rows }: { rows: string[] }) => (
  <Pixels rows={rows} className="dead">
    <Ink rows={rows} />
  </Pixels>
);

function Pixels({ rows, className, children }: { rows: string[]; className?: string; children: React.ReactNode }) {
  const [width, height] = [rows[0].length, rows.length];
  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} width={width * BLOCK} height={height * BLOCK} shapeRendering="crispEdges" aria-hidden="true">
      {children}
    </svg>
  );
}

// The 1947 moth in its display case. Once caught, the empty case and its tape stay.
export default function Specimen({ hunted }: { hunted: boolean }) {
  return (
    <div className="plate">
      {/* the moth's size, kept when it is gone */}
      <div className="mount">
        {hunted ? <HiddenMoth moth={4} specimen /> : <Dead rows={unmarked} />}
        {/* without JavaScript there is no hunt, and the moth stays in its case */}
        {hunted && (
          <noscript>
            <Dead rows={moth} />
          </noscript>
        )}
      </div>
      <div className="tape">
        <Pixels rows={tape}>
          <path d={runs(tape, "o")} fill="var(--k)" />
          <path d={runs(tape, "2")} fill="#6e625c" />
          <path d={runs(tape, "3")} fill="#9a8c86" />
        </Pixels>
      </div>
    </div>
  );
}
