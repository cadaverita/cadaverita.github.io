import { isSmallWing, smallRows, smallShutRows } from "@/lib/art";
import { Ink, pick } from "./MothInk";

// The logo's moth, as it is on the other side. Drawn when the site is built, so the
// page carries no drawing code.
export default function MothArt() {
  const rows = smallRows();
  const [width, height] = [rows[0].length, rows.length];
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width * 3} height={height * 3} shapeRendering="crispEdges" aria-hidden="true">
      <g className="mothdoor-wing">
        <Ink rows={pick(rows, true, isSmallWing)} />
      </g>
      <g className="mothdoor-wing mothdoor-shut">
        <Ink rows={smallShutRows()} />
      </g>
      <Ink rows={pick(rows, false, isSmallWing)} />
    </svg>
  );
}
