// The little that the public page itself needs of the moth door. The rest, in door.ts, is only
// fetched when the moth is near.
export const COVER_ID = "mothdoor-cover";

// What the browser remembers. Every project at this web address shares one memory, so the
// names begin with "hur-".
export const DOOR_KEY = "hur-door"; // kept: the moth has been found
export const PLACE_KEY = "hur-surface"; // for this tab: where the page was left
export const BACK_KEY = "hur-back"; // the next page is a return; serves once
export const RING_KEY = "hur-surface-keys"; // that return was made by keyboard

// How long the way through may take to open before the moth can be tried again.
export const STUCK = 10000;

export function withTimeout<T>(work: Promise<T>, ms: number): Promise<T | "late"> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<"late">((done) => (timer = setTimeout(done, ms, "late")));
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

// The saved scroll position, or null when there is none to trust.
export function readReturn(raw: string | null): number | null {
  return raw && /^\d+$/.test(raw) ? Number(raw) : null;
}
