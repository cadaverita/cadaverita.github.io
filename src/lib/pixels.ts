// Pixel drawings are stored as rows of characters, one character per block.

// Completes a drawing from its left half. The last column of each row is the center.
export function mirror(half: string[]): string[] {
  return half.map((row) => row + [...row].slice(0, -1).reverse().join(""));
}

// One SVG path covering every horizontal run of `ch`.
export function runs(rows: string[], ch: string): string {
  const pattern = new RegExp(ch + "+", "g");
  return rows
    .map((row, y) =>
      [...row.matchAll(pattern)].map((m) => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`).join(""),
    )
    .join("");
}
