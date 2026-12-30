import { VT323 } from "next/font/google";
import { isSmallWing, smallRows, smallShutRows } from "@/lib/art";
import { CLOSE, closing, createEater, gridOf, holesPath, withTimeout } from "@/lib/door";
import { STUCK } from "@/lib/doorstep";
import { onlySkip } from "@/lib/skip";

// Loaded with this file, not with the page.
const machine = VT323({ subsets: ["latin"], weight: "400", preload: false });

const INK: Record<string, string> = { 4: "#ff3236", 2: "#a81a28", o: "#020000" };
const OPEN = smallRows();
const SHUT = (() => {
  const wings = smallShutRows();
  return OPEN.map((row, y) => [...row].map((c, x) => (wings[y][x] !== "." ? wings[y][x] : isSmallWing(x, y) ? "." : c)).join(""));
})();

// ---- the page behind ----
type Gate = { dialog: HTMLDialogElement; frame: HTMLIFrameElement; canvas: HTMLCanvasElement; skip: HTMLButtonElement; ready: Promise<boolean> };
let gate: Gate | null = null;

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string) => {
  const node = document.createElement(tag);
  node.className = name;
  return node;
};

// Loads the page behind, out of sight and out of reach. A dialog, so that it can later lie
// over everything without being moved, which would load it again.
export function prepare(place: string): Gate {
  if (gate) return gate;
  const dialog = make("dialog", "mothdoor-gate");
  const frame = make("iframe", "mothdoor-frame");
  const canvas = make("canvas", "mothdoor-canvas");
  const skip = make("button", `mothdoor-skip ${machine.className}`);
  skip.type = "button";
  skip.textContent = "Skip";
  frame.inert = true;
  frame.tabIndex = -1;
  frame.setAttribute("aria-hidden", "true");
  frame.src = place;
  const ready = new Promise<boolean>((done) => {
    frame.addEventListener(
      "load",
      () => {
        // an error page loads too, but it is not the place
        const page = frame.contentDocument;
        if (!page?.querySelector("main.home")) return done(false);
        page.fonts.ready.then(() => done(true));
      },
      { once: true },
    );
  });
  dialog.append(frame, canvas, skip);
  document.body.append(dialog);
  return (gate = { dialog, frame, canvas, skip, ready });
}

// ---- drawing ----
// About 14 pictures a second, choppy on purpose. `draw` returns true when it has finished.
function play(draw: (seconds: number) => boolean, done: () => void): () => void {
  let start = -1;
  let last = -1;
  let frame = requestAnimationFrame(function tick(now) {
    if (start < 0) start = now;
    const n = Math.floor((now - start) / 70);
    if (n !== last) {
      last = n;
      let over = true;
      try {
        over = draw(n * 0.07);
      } catch {}
      if (over) return done();
    }
    frame = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(frame);
}

function setUp(canvas: HTMLCanvasElement, moth: HTMLElement) {
  const box = moth.getBoundingClientRect();
  const page = {
    width: innerWidth,
    height: innerHeight,
    block: innerWidth < 700 ? 9 : 12,
    from: [box.left + box.width / 2, box.top + box.height / 2] as [number, number],
  };
  canvas.width = page.width;
  canvas.height = page.height;
  return { page, ...gridOf(page), pen: canvas.getContext("2d")! };
}
type Board = ReturnType<typeof setUp>;

// the ragged edge of the holes, brightest where it was just bitten
function drawRim({ page: { block }, cols, rows, pen }: Board, isOpen: (cell: number) => boolean, fresh?: Set<number>) {
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      if (!isOpen(i)) continue;
      const hot = fresh?.has(i);
      const edge =
        (x > 0 && !isOpen(i - 1)) || (x < cols - 1 && !isOpen(i + 1)) || (y > 0 && !isOpen(i - cols)) || (y < rows - 1 && !isOpen(i + cols));
      if (!edge && !(hot && Math.random() < 0.22)) continue;
      pen.fillStyle = hot ? (Math.random() < 0.4 ? "#ddd3cc" : "#ff3236") : Math.random() < 0.3 ? "#a81a28" : "#6e0d18";
      pen.fillRect(x * block, y * block, block, block);
    }
  }
}

function drawMoth(pen: CanvasRenderingContext2D, x: number, y: number, block: number, rows: string[]) {
  const [left, top] = [Math.round(x - 7.5 * block), Math.round(y - 6 * block)];
  rows.forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (!INK[c]) return;
      pen.fillStyle = INK[c];
      pen.fillRect(left + i * block, top + j * block, block, block);
    }),
  );
}

type Crumb = { x: number; y: number; dx: number; dy: number; born: number; shade: string };

function eat(canvas: HTMLCanvasElement, frame: HTMLElement, moth: HTMLElement, quick: boolean, done: () => void) {
  const board = setUp(canvas, moth);
  const { page, cols, rows, pen } = board;
  const { block } = page;
  const eater = createEater({ ...page, quick });
  const size = page.width < 700 ? 3 : 4;
  const grain = Math.floor(block / 3);
  let crumbs: Crumb[] = [];
  let before: number[] = [];
  let then = 0;

  return play((now) => {
    const { left, fresh } = eater.step(now);
    if (!left) return true;
    frame.style.clipPath = `path("${holesPath(eater.isOpen, cols, rows, block)}")`;
    pen.clearRect(0, 0, page.width, page.height);
    drawRim(board, eater.isOpen, new Set([...before, ...fresh]));
    before = fresh;

    for (const i of fresh) {
      if (crumbs.length >= 130 || Math.random() >= 0.16) continue;
      const shade = Math.random();
      crumbs.push({
        x: ((i % cols) + 0.5) * block,
        y: (((i / cols) | 0) + 0.5) * block,
        dx: (Math.random() - 0.5) * 50,
        dy: -30 - Math.random() * 50,
        born: now,
        shade: shade < 0.2 ? "#ff3236" : shade < 0.6 ? "#7a161c" : "#3a1019",
      });
    }
    const passed = now - then;
    then = now;
    crumbs = crumbs.filter((c) => now - c.born < 1.1);
    for (const c of crumbs) {
      c.dy += 420 * passed;
      c.x += c.dx * passed;
      c.y += c.dy * passed;
      pen.fillStyle = c.shade;
      pen.fillRect(Math.round(c.x / grain) * grain, Math.round(c.y / grain) * grain, grain, grain);
    }
    for (const m of eater.moths(now)) drawMoth(pen, m.x, m.y, m.small ? size - 1 : size, m.shut ? SHUT : OPEN);
    return false;
  }, done);
}

// ---- in ----
type Way = { place: string; quick: boolean; patience: number; leave: () => void; free: () => void };

export async function enter(moth: HTMLElement, { place, quick, patience, leave, free }: Way) {
  const { dialog, frame, canvas, skip, ready } = prepare(place);
  const root = document.documentElement;
  const nav = document.querySelector("nav");
  let eating = false;
  let over = false;
  let stop = () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;

  // The page as it was, whatever has happened. Nobody is left on a page with holes in it.
  const putBack = () => {
    over = true;
    stop();
    clearTimeout(timer);
    removeEventListener("keydown", key, true);
    removeEventListener("resize", resized);
    removeEventListener("pagehide", putBack);
    removeEventListener("popstate", stay);
    root.style.overflow = document.body.style.paddingRight = "";
    if (nav) nav.style.paddingRight = "";
    moth.style.visibility = "";
    dialog.remove();
    gate = null;
  };

  // Staying after all. Should the way there still be opening, it is given up, or the page
  // would come back only to be pulled away.
  const stay = () => {
    window.stop();
    putBack();
    free();
  };

  // Once: go there for real. The page behind stays in view until it is replaced by itself.
  const arrive = () => {
    if (over) return;
    over = true;
    stop();
    if (eating) {
      canvas.hidden = skip.hidden = true;
      frame.style.clipPath = "none";
      // and as a picture, a little longer: see arrival.ts
      const hold = make("style", "");
      hold.textContent = "@view-transition{navigation:auto}";
      dialog.append(hold);
      // still here: the way was blocked
      timer = setTimeout(stay, STUCK);
    } else putBack();
    leave();
  };

  const key = onlySkip(skip, arrive);
  const resized = () => {
    if (eating) arrive();
  };

  try {
    dialog.showModal();
  } catch {
    return arrive();
  }
  skip.focus({ preventScroll: true });
  // The scroll bar goes, so what is behind has the whole window, as it will when it is real.
  // Its room is kept, so nothing on the page moves.
  const bar = `${innerWidth - root.clientWidth}px`;
  root.style.overflow = "hidden";
  document.body.style.paddingRight = bar;
  if (nav) nav.style.paddingRight = bar;

  addEventListener("keydown", key, true);
  addEventListener("resize", resized);
  // left by the Back button: the browser may keep this page and show it again later
  addEventListener("pagehide", putBack);
  // Back to a place on this same page, such as before a menu link: the page is not left
  addEventListener("popstate", stay);
  // the second click of a double click may land on Skip
  skip.addEventListener("click", (event) => event.detail > 1 || arrive());
  dialog.addEventListener("mousedown", (event) => event.preventDefault()); // focus stays on Skip
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    arrive();
  });

  const loaded = await withTimeout(ready, Math.max(0, patience));
  if (over) return;
  if (loaded !== true) return arrive();
  eating = true;
  moth.style.visibility = "hidden";
  stop = eat(canvas, frame, moth, quick, arrive);
}

// ---- back: one hole closes on the moth ----
export function mend(moth: HTMLElement) {
  const canvas = make("canvas", "mothdoor-canvas");
  const board = setUp(canvas, moth);
  const { page, cols, rows, pen } = board;
  const open = closing(page);
  const draw = (now: number) => {
    const isOpen = (cell: number) => open(cell, now);
    pen.clearRect(0, 0, page.width, page.height);
    pen.fillStyle = "#020000";
    pen.fill(new Path2D(holesPath(isOpen, cols, rows, page.block)));
    drawRim(board, isOpen);
    return now >= CLOSE;
  };
  draw(0); // in place before the cover comes off
  document.body.append(canvas);
  const end = () => {
    stop();
    canvas.remove();
    removeEventListener("resize", end);
    removeEventListener("pagehide", end);
  };
  const stop = play(draw, end);
  addEventListener("resize", end);
  addEventListener("pagehide", end);
}
