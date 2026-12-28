"use client";

import { useEffect, useRef } from "react";

// Each block holds two characters.
const BLOCK_W = 14.4;
const BLOCK_H = 20;
const REACH = 160;
const REST = [20, 3, 6]; // #140306
const LIT = [185, 25, 42];

// Where the light was last, kept while moving between chapters.
let last: [number, number] | null = null;

const color = (v: number) => `rgb(${REST.map((n, i) => Math.round(n + (LIT[i] - n) * v))})`;

// Source code filling the background, lit near the cursor or the last touch.
export default function HiddenCode({ source }: { source: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !source) return;

    // next/font renames its fonts, so the real family name comes from the CSS variable.
    const family = getComputedStyle(canvas).getPropertyValue("--font-vt323").trim() || "monospace";
    const font = `18px ${family}`;
    let frame = 0;
    let gone = false;
    let ready = false;

    const draw = () => {
      frame = 0;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const ratio = window.devicePixelRatio || 1;
      const [w, h] = [Math.round(width * ratio), Math.round(height * ratio)];
      // setting the size also wipes the canvas, so only do it when it changes
      if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.font = font;
      context.textBaseline = "middle";

      const [px, py] = last ?? [width * 0.5, height * 0.2];
      const text = source + " " + source;
      const rest = color(0);
      let at = 0;
      for (let y = 0; y * BLOCK_H < height; y++) {
        for (let x = 0; x * BLOCK_W < width; x++, at = (at + 2) % source.length) {
          const distance = Math.hypot(x * BLOCK_W + 7 - px, y * BLOCK_H + 10 - py);
          context.fillStyle = distance < REACH ? color(1 - distance / REACH) : rest;
          context.fillText(text.slice(at, at + 2), x * BLOCK_W, y * BLOCK_H + 10);
        }
      }
    };

    // at most one drawing per screen frame
    const redraw = () => {
      if (ready && !frame) frame = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      last = [event.clientX, event.clientY];
      redraw();
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    window.addEventListener("resize", redraw);

    const start = () => {
      if (gone) return;
      ready = true;
      draw();
      dispatchEvent(new Event("etched")); // the page looks finished: see arrival.ts
    };
    // draw with the pixel font, or with the fallback if it cannot be loaded
    document.fonts.load(font).then(start, start);

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("resize", redraw);
    };
  }, [source]);

  return <canvas ref={ref} className="etch" aria-hidden="true" />;
}
