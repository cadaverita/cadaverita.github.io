import { EMBLEMS, INKS } from "@/lib/art";
import { runs } from "@/lib/pixels";

// A diary emblem, one path per ink. The stylesheet sets its width: 4 pixels a block, 3 on phones.
export default function Emblem({ name }: { name: keyof typeof EMBLEMS }) {
  const rows = EMBLEMS[name];
  return (
    <svg className="emblem" viewBox={`0 0 ${rows[0].length} ${rows.length}`} shapeRendering="crispEdges" aria-hidden="true">
      {Object.entries(INKS).map(([ink, fill]) => (
        <path key={ink} className={`i${ink}`} d={runs(rows, ink)} fill={fill} />
      ))}
    </svg>
  );
}
