// The rules of the moth hunt. Moth number i carries the letter WORD[i].
export const WORD = "PARAGON";
// as it is shown once solved
export const NAME = WORD[0] + WORD.slice(1).toLowerCase();

export type Hunt = { found: number[]; solved: boolean; placed: number[] };
export type HuntAction = { type: "catch" | "place"; moth: number } | { type: "takeBack"; slot: number } | { type: "restart" };

export const emptyHunt: Hunt = { found: [], solved: false, placed: [] };

const isMoth = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < WORD.length;

// Saved progress, trusted no further than it makes sense.
export function cleanHunt(value: unknown): Hunt {
  const saved = (value ?? {}) as { found?: unknown; solved?: unknown };
  const found = Array.isArray(saved.found) ? [...new Set(saved.found.filter(isMoth))] : [];
  return { found, solved: saved.solved === true && found.length === WORD.length, placed: [] };
}

// Adds what another tab has saved, so neither loses a catch. Placed letters stay here.
export function mergeHunt(here: Hunt, saved: Hunt): Hunt {
  return {
    found: [...new Set([...here.found, ...saved.found])],
    solved: here.solved || saved.solved,
    placed: here.placed,
  };
}

// What this tab should hold, given what memory holds now: null when it holds nothing,
// undefined when it cannot be read. Memory is the truth, so a restart made elsewhere
// is not undone. Only when it cannot be read, or the last write to it did not stick
// (`unsaved`), does this tab keep its own moths.
export function recallHunt(here: Hunt, saved: Hunt | null | undefined, unsaved: boolean): Hunt {
  if (saved === undefined) return here;
  if (unsaved) return saved ? mergeHunt(here, saved) : here;
  const { found, solved } = saved ?? emptyHunt;
  const stillFound = (moth: number) => found.includes(moth);
  // in this tab's order, so letters already in the tray do not change places
  return { found: [...new Set([...here.found.filter(stillFound), ...found])], solved, placed: here.placed.filter(stillFound) };
}

export function huntStep(hunt: Hunt, action: HuntAction): Hunt {
  if (action.type === "restart") return emptyHunt;
  if (hunt.solved) return hunt;
  if (action.type === "takeBack") return { ...hunt, placed: hunt.placed.filter((_, i) => i !== action.slot) };

  const { moth } = action;
  if (action.type === "catch") {
    return !isMoth(moth) || hunt.found.includes(moth) ? hunt : { ...hunt, found: [...hunt.found, moth] };
  }
  if (hunt.found.length < WORD.length || !hunt.found.includes(moth) || hunt.placed.includes(moth)) return hunt;
  const placed = [...hunt.placed, moth];
  if (placed.length < WORD.length) return { ...hunt, placed };
  return placed.map((i) => WORD[i]).join("") === WORD ? { ...hunt, placed, solved: true } : { ...hunt, placed: [] };
}

// owed: from the action that solves until it starts playing
export type Reveal = "no" | "due" | "playing";

export function revealAfter(now: Reveal, before: Hunt, after: Hunt): Reveal {
  if (!after.solved) return "no";
  return before.solved ? now : "due";
}

export function trayMessage(hunt: Hunt, wrong: boolean): string {
  if (hunt.solved) return "Yes.";
  if (wrong) return "That is not the word. Chapter V knows it.";
  if (hunt.found.length === WORD.length) return "Seven letters, all backwards. Put them in order.";
  if (hunt.found.length === 1) return "There was something written on its wings.";
  return `${hunt.found.length} of ${WORD.length}`;
}

export function bitsOf(letter: string): string {
  return letter.charCodeAt(0).toString(2).padStart(8, "0");
}
