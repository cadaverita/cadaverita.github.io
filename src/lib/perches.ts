// Where the moths sit. Those that roam have three places each on their own page, chosen by hand;
// one is picked when a hunt begins and kept until it is started again. The places themselves are
// in the stylesheet, as .perch-<moth>-<spot>. Moth 0 opens the hunt and moth 4 lies in its case,
// so those two never move.
export const SPOTS = 3;
export const ROAMING = [1, 2, 3, 5, 6];
const MOTHS = 7;

const isSpot = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < SPOTS;

export const rollPerches = (random: () => number = Math.random): number[] => Array.from({ length: MOTHS }, () => Math.floor(random() * SPOTS));

// For a new hunt: every moth somewhere other than where it was.
export const movePerches = (was: number[], random: () => number = Math.random): number[] =>
  was.map((spot) => (spot + 1 + Math.floor(random() * (SPOTS - 1))) % SPOTS);

// What memory holds, or null if that is not a full set of places.
export const cleanPerches = (value: unknown): number[] | null =>
  Array.isArray(value) && value.length === MOTHS && value.every(isSpot) ? value : null;
