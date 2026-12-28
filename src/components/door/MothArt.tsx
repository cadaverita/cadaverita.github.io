import { mothRows, shutRows } from "@/lib/art";
import { Ink, pick } from "./MothInk";

// The hidden moth with no letter, at 2 pixels a block. Drawn when the site is built, so the
// page carries no drawing code.
export default function MothArt() {
  const rows = mothRows();
  const [width, height] = [rows[0].length, rows.length];
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width * 2} height={height * 2} shapeRendering="crispEdges" aria-hidden="true">
      <g className="mothdoor-wing">
        <Ink rows={pick(rows, true)} />
      </g>
      <g className="mothdoor-wing mothdoor-shut">
        <Ink rows={shutRows()} />
      </g>
      <Ink rows={pick(rows, false)} />
    </svg>
  );
}
