// The reveal: digits rain, form a moth, become the word, and the word flies to its place.
// Ported from the mockup. The word is given by the caller, so it is written nowhere here.
import { mothRows } from "./art.ts";
import { bitsOf } from "./hunt.ts";

const BLACK = "#020000";
const RED = "#d81c26";
const HOT = "#ff3236";
const STILL_FOR = 2.6; // seconds, with reduced motion
const FONT_WAIT = 4000;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

// How far along each part is, from 0 to 1.
export function phases(seconds: number): { dark: number; moth: number; word: number; fly: number; done: boolean } {
  return {
    // up once and down once, never a flash
    dark: seconds < 6.9 ? clamp(seconds / 0.9) : clamp(1 - (seconds - 6.9) / 1.1),
    moth: clamp((seconds - 1.7) / 1.5),
    word: clamp((seconds - 4.7) / 1.35),
    fly: clamp((seconds - 6.7) / 1.11),
    done: seconds >= 8.1,
  };
}

// How wide the wings are while the moth stands: two beats, each narrowing them by a fifth.
export function flap(seconds: number): number {
  return seconds > 3.2 && seconds < 4.7 ? 1 - 0.2 * Math.pow(Math.sin(((seconds - 3.2) / 1.5) * Math.PI * 2), 2) : 1;
}

function shuffle<T>(list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Where the digits stand to write the word across the middle of the screen.
function wordPoints(word: string, font: string, step: number, width: number, height: number): [number, number][] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.ceil(parseFloat(font) * 1.4);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("no canvas");
  context.font = font;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(word, canvas.width / 2, canvas.height / 2);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const points: [number, number][] = [];
  for (let y = step / 2; y < canvas.height; y += step)
    for (let x = step / 2; x < canvas.width; x += step)
      if (data[((y | 0) * canvas.width + (x | 0)) * 4 + 3] > 120) points.push([x, y - canvas.height / 2 + height / 2]);
  return points;
}

// The giant moth: points in a space about 230 wide, with how strongly each is inked.
function mothPoints(step: number): [number, number, number][] {
  const rows = mothRows();
  const points: [number, number, number][] = [];
  for (let y = -95; y < 96; y += step)
    for (let x = -115; x < 116; x += step) {
      const ink = rows[Math.floor(y / 8 + rows.length / 2)]?.[Math.floor(x / 8 + rows[0].length / 2)];
      if (ink === "4") points.push([x, y, 1]);
      else if (ink === "2") points.push([x, y, 0.5]);
    }
  return points;
}

type Options = {
  word: string;
  font: string; // the family the word is written in
  target: DOMRect; // where the word flies to
  retarget?: () => DOMRect; // asked again if the window changes size
  still: boolean;
  onDone: () => void;
};

// Plays on `canvas`, which fills the screen. Returns a way to end it early, without onDone.
export function startReveal(canvas: HTMLCanvasElement, { word, font, target, retarget, still, onDone }: Options): () => void {
  let frame = 0;
  let over = false;
  let resized = () => {};
  const stop = () => {
    over = true;
    cancelAnimationFrame(frame);
    clearTimeout(late);
    removeEventListener("resize", resized);
  };
  const finish = () => {
    if (over) return;
    stop();
    onDone();
  };
  const late = setTimeout(finish, FONT_WAIT);

  const start = async () => {
    const context = canvas.getContext("2d");
    // the first family only: a stand-in font must not pass for the real one
    const family = font.split(",")[0];
    if (!context || !family) return finish();
    const digits = getComputedStyle(canvas).getPropertyValue("--font-vt323").trim() || "monospace";
    const [faces] = await Promise.all([document.fonts.load(`100px ${family}`, word), document.fonts.load(`20px ${digits}`, "01")]);
    if (over) return;
    if (!faces.length) return finish();
    clearTimeout(late);

    const bits = [...word.toUpperCase()].map(bitsOf).join("");
    // kept as fractions, so they survive a change of size
    const seeds = Array.from({ length: 2600 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      fall: 90 + Math.random() * 260,
      digit: bits[i % bits.length],
      delay: Math.random() * 0.35,
      tx: Math.random(),
      ty: Math.random(),
    }));

    let width = 0;
    let height = 0;
    let ratio = 1;
    let step = 0;
    let size = 0;
    let scale = 0;
    let small = false; // a moth so small that its digits need help to be seen
    let letters: [number, number][] = [];
    let shape: [number, number, number][] = [];
    let to = target;

    const layout = () => {
      // as shown: the window's own size would count a scroll bar the canvas does not cover
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      ratio = Math.min(3, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      step = Math.max(width < 700 ? 3.4 : 4.5, Math.min(9, width / 150));
      size = Math.min(width * 0.27, height * 0.5, 340);
      if (still) return;
      scale = (Math.min(width * 0.92, height * 0.86) * 200) / 232;
      small = scale < 400;
      letters = shuffle(wordPoints(word, `${size}px ${family}`, step, width, height));
      shape = shuffle(mothPoints(((step * 200) / scale) * 1.15));
      if (!letters.length || !shape.length) throw new Error("nothing to draw");
    };
    layout();

    const draw = (seconds: number) => {
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.textAlign = "center";
      context.textBaseline = "middle";
      if (still) {
        context.fillStyle = BLACK;
        context.fillRect(0, 0, width, height);
        context.fillStyle = RED;
        context.font = `${size}px ${family}`;
        context.fillText(word, width / 2, height / 2);
        if (seconds >= STILL_FOR) finish();
        return;
      }

      const now = phases(seconds);
      context.globalAlpha = now.dark;
      context.fillStyle = BLACK;
      context.fillRect(0, 0, width, height);
      context.font = `${step * (small ? 2 : 1.35)}px ${digits}`;
      const spread = flap(seconds);
      const appear = Math.min(1, seconds / 0.8);
      const fade = seconds > 7.5 ? clamp(1 - (seconds - 7.5) / 0.6) : 1;
      const count = Math.min(seeds.length, Math.max(shape.length, letters.length));
      for (let i = 0; i < count; i++) {
        const p = seeds[i];
        const [mx, my, ink] = shape[i % shape.length];
        const [wx, wy] = letters[i % letters.length];
        const a = ease((now.moth * 1.5 - p.delay) / 1.15);
        const b = ease(now.word * 1.35 - p.delay);
        const c = ease((now.fly * 1.11 - p.delay * 0.6) / 0.9);
        const rx = p.x * width;
        const ry = (p.y * height + p.fall * Math.min(seconds, 3)) % height;
        const out = Math.abs(mx);
        const wing = my >= -64 && out > (my >= -40 ? 20 : 44);
        let x = rx + (width / 2 + ((wing ? Math.sign(mx) * (20 + (out - 20) * spread) : mx) * scale) / 200 - rx) * a;
        let y = ry + (height / 2 + (my * scale) / 200 - ry) * a;
        x += (wx - x) * b;
        y += (wy - y) * b;
        x += (to.left + p.tx * to.width - x) * c;
        y += (to.top + p.ty * to.height - y) * c;
        // how strongly this point of the moth is inked: the lower wings stay the darker
        const shade = small && ink < 1 ? 0.62 : ink;
        context.globalAlpha = appear * (0.35 + 0.65 * a) * (1 - (1 - shade) * a * (1 - b)) * fade;
        // on a small screen the upper wings take the hotter red as each digit arrives
        context.fillStyle = (b > 0.95 && c === 0) || (small && ink === 1 && a > 0.6 && b < 0.4) ? HOT : RED;
        context.fillText(p.digit, x, y);
      }
      context.globalAlpha = 1;
      if (now.done) finish();
    };

    resized = () => {
      try {
        layout();
        to = retarget?.() ?? to;
      } catch {
        finish();
      }
    };
    addEventListener("resize", resized);

    // time stands still while the tab is hidden, so nothing is missed
    let elapsed = 0;
    let last: number | undefined;
    const tick = (time: number) => {
      elapsed += Math.min(100, time - (last ?? time));
      last = time;
      try {
        draw(elapsed / 1000);
      } catch {
        return finish();
      }
      if (!over) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };

  start().catch(finish);
  return stop;
}
