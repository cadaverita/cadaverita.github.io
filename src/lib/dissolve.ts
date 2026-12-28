// A small drawing breaks into its blocks, which drift away as digits.
// Ported from the mockup. Draws on a canvas of its own and removes it when done.
const BRIGHT = "#ff8d97";
const RED = "#e8283a";
const DARK = "#8a1420";

// `rows` is the drawing, `digits` what its blocks turn into, (cx, cy) its middle on
// the screen and `block` the size of one block. Returns a way to stop it early.
export function dissolve(rows: string[], digits: string, cx: number, cy: number, block: number): () => void {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40";
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  document.body.appendChild(canvas);

  const pieces: { x: number; y: number; digit: string; delay: number; vx: number; vy: number; fill: string }[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((ink, x) => {
      if (ink === "." || ink === "o") return;
      const dx = (x - row.length / 2 + 0.5) * block;
      const dy = (y - rows.length / 2 + 0.5) * block;
      pieces.push({
        x: cx + dx,
        y: cy + dy,
        digit: digits[pieces.length % digits.length],
        delay: 260 + Math.random() * 420,
        vx: dx * 0.9 + (Math.random() - 0.5) * 50,
        vy: -50 - Math.random() * 90,
        fill: ink === "2" ? DARK : RED,
      });
    }),
  );

  // next/font renames its fonts, so the real family name comes from the CSS variable
  const family = getComputedStyle(document.body).getPropertyValue("--font-vt323").trim() || "monospace";
  const font = `${Math.max(12, block * 2.4)}px ${family}`;
  let frame = 0;
  let start: number | undefined;

  const stop = () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", hide);
    canvas.remove();
  };
  const hide = () => {
    if (document.hidden) stop();
  };

  const draw = (now: number) => {
    start ??= now;
    const time = now - start;
    let live = false;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, innerWidth, innerHeight);
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = font;
    for (const p of pieces) {
      const u = (time - p.delay) / 1300;
      if (u >= 1) continue;
      live = true;
      if (u < 0) {
        context.globalAlpha = 1;
        context.fillStyle = p.fill;
        context.fillRect(p.x - block / 2, p.y - block / 2, block, block);
      } else {
        const s = u * 1.3;
        context.globalAlpha = 1 - u * u;
        context.fillStyle = u < 0.25 ? BRIGHT : RED;
        context.fillText(p.digit, p.x + p.vx * s, p.y + p.vy * s + 34 * s * s);
      }
    }
    if (live) frame = requestAnimationFrame(draw);
    else stop();
  };

  document.addEventListener("visibilitychange", hide);
  frame = requestAnimationFrame(draw);
  return stop;
}
