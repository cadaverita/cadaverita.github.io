"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { Ink, pick } from "@/components/door/MothInk";
import { mothRows, shutRows, type Letter } from "@/lib/art";
import { dissolve } from "@/lib/dissolve";
import { WORD, bitsOf } from "@/lib/hunt";
import { useHunt, useHuntState } from "./HuntProvider";
import { handOver } from "./Tray";

// ---- the light near the cursor: one listener for every moth on the page ----
const REACH = 230;
const lit = new Set<HTMLElement>();
let pointer: [number, number] | null = null;
let frame = 0;

function shine() {
  frame = 0;
  if (!pointer) return;
  const [x, y] = pointer;
  // screens without hover start brighter, as in the stylesheet
  const from = matchMedia("(hover: none)").matches ? [74, 13, 22] : [38, 7, 12];
  for (const moth of lit) {
    const box = moth.getBoundingClientRect();
    const v = Math.max(0, 1 - Math.hypot(box.left + box.width / 2 - x, box.top + box.height / 2 - y) / REACH);
    moth.style.color = v ? `rgb(${[216, 28, 38].map((to, i) => Math.round(from[i] + (to - from[i]) * v))})` : "";
  }
}

function move(event: PointerEvent) {
  pointer = [event.clientX, event.clientY];
  if (!frame && !document.hidden) frame = requestAnimationFrame(shine);
}

function rest() {
  if (!document.hidden) return;
  cancelAnimationFrame(frame);
  frame = 0;
}

function light(moth: HTMLElement) {
  if (!lit.size) {
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", move, { passive: true });
    document.addEventListener("visibilitychange", rest);
  }
  lit.add(moth);
  return () => {
    lit.delete(moth);
    if (lit.size) return;
    removeEventListener("pointermove", move);
    removeEventListener("pointerdown", move);
    document.removeEventListener("visibilitychange", rest);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}

// Keyboard focus must not fall to nowhere when the moth goes: it moves to the next
// thing on screen, or the one before, or the chapter's tab in the header.
function passFocus(moth: HTMLElement) {
  const main = moth.closest("main");
  if (!main) return;
  const near = [...main.querySelectorAll<HTMLElement>('a[href], button:not(.moth), [tabindex="0"]')].filter((node) => {
    const box = node.getBoundingClientRect();
    return box.height > 0 && box.bottom > 0 && box.top < innerHeight;
  });
  const next = near.find((node) => moth.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) ?? near.at(-1);
  const header = document.querySelector<HTMLElement>("header [aria-current]") ?? document.querySelector<HTMLElement>(".logo");
  (next ?? header)?.focus(); // scrolls only if it lies under the header or the tray
  handOver.from = document.activeElement;
}

type Props = {
  moth: number;
  specimen?: boolean; // dead in its case: bigger, still, and its letter shows
  spot?: number; // shown only when this is the place picked for it; without one it never moves
};

export default function HiddenMoth({ moth, specimen, spot }: Props) {
  const { hunt, act } = useHunt();
  const { ready, perches } = useHuntState();
  const button = useRef<HTMLButtonElement>(null);
  const shown = ready && !hunt.found.includes(moth) && (spot === undefined || perches[moth] === spot);
  const block = specimen ? 8 : 3;

  useEffect(() => {
    if (shown && !specimen && button.current) return light(button.current);
  }, [shown, specimen]);

  if (!shown) return null;

  const letter = WORD[moth] as Letter;
  const plain = mothRows();
  const marked = mothRows(letter);
  const [width, height] = [plain[0].length, plain.length];
  const delay = { animationDelay: `${-moth * 1.7}s` };

  const take = (event: MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (event.currentTarget.matches(":focus-visible")) passFocus(event.currentTarget);
    dissolve(marked, bitsOf(letter), box.left + box.width / 2, box.top + box.height / 2, block);
    act({ type: "catch", moth });
  };

  return (
    <button ref={button} type="button" className={specimen ? "moth plain" : `moth perch-${moth}${spot === undefined ? "" : `-${spot}`}`} aria-label="A moth" onClick={take}>
      <svg viewBox={`0 0 ${width} ${height}`} width={width * block} height={height * block} shapeRendering="crispEdges" aria-hidden="true">
        <g className="w" style={delay}>
          <Ink rows={pick(plain, true)} />
        </g>
        {/* the twitch: no letter, or it would show in passing */}
        <g className="w shut" style={delay}>
          <Ink rows={shutRows()} />
        </g>
        <g className="w mark" style={delay}>
          <Ink rows={pick(marked, true)} />
        </g>
        <Ink rows={pick(plain, false)} />
      </svg>
    </button>
  );
}
