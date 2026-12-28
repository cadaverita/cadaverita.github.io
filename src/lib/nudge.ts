/** How far to scroll so an element from `top` to `bottom` sits in the free space from `from` to `to`.
    One taller than that space is left alone: moving it would push its start out of view. */
export function nudge(top: number, bottom: number, from: number, to: number): number {
  const spare = to - from - (bottom - top);
  if (spare < 0) return 0;
  const gap = Math.min(8, spare / 2); // for the focus ring
  if (top < from) return top - from - gap;
  if (bottom > to) return bottom - to + gap;
  return 0;
}

/** What is left for the page. The tray is at whichever end of the window has less room beyond it;
    its height and where it starts do not tell, since a tall one in a short window starts high up. */
export function room(header: number, tray: { top: number; bottom: number }, height: number): { from: number; to: number } {
  return height - tray.bottom > tray.top - header ? { from: Math.max(header, tray.bottom), to: height } : { from: header, to: tray.top };
}
