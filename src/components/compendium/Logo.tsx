import { SMALL } from "@/lib/art";
import { mirror, runs } from "@/lib/pixels";

const rows = mirror(SMALL);

// The moth logo. `block` is the size of one block in pixels: whole numbers only.
export default function Logo({ block = 3 }: { block?: number }) {
  const width = rows[0].length;
  return (
    <svg viewBox={`0 0 ${width} ${rows.length}`} width={width * block} height={rows.length * block} shapeRendering="crispEdges" aria-hidden="true">
      <path d={runs(rows, "4")} fill="currentColor" />
      <path d={runs(rows, "2")} fill="currentColor" opacity=".62" />
    </svg>
  );
}
