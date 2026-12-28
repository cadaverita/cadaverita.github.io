"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Letter } from "@/lib/art";
import { WORD, trayMessage } from "@/lib/hunt";
import { runs } from "@/lib/pixels";
import { nudge, room } from "@/lib/nudge";
import { useHunt, useHuntState, useReveal } from "./HuntProvider";

// The wing letters as the tray shows them, 5 by 5. Kept here, out of any page's background code.
const GLYPHS: Record<Letter, string[]> = {
  P: ["####.", "#...#", "####.", "#....", "#...."],
  A: [".###.", "#...#", "#####", "#...#", "#...#"],
  R: ["####.", "#...#", "####.", "#..#.", "#...#"],
  G: [".####", "#....", "#..##", "#...#", ".####"],
  O: [".###.", "#...#", "#...#", "#...#", ".###."],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#"],
};

const Glyph = ({ moth }: { moth: number }) => (
  <i>
    <svg viewBox="0 0 5 5" shapeRendering="crispEdges" aria-hidden="true">
      <path d={runs(GLYPHS[WORD[moth] as Letter], "#")} fill="currentColor" />
    </svg>
  </i>
);

// Set when a moth is caught by keyboard: where its focus was sent. If that catch completes
// the letters, focus goes on from there to the first of them.
export const handOver: { from: Element | null } = { from: null };

// What has been caught. Letters stay backwards until they are put in place.
export default function Tray() {
  const { hunt, wrong, act } = useHunt();
  const { ready, fresh } = useHuntState();
  const { reveal } = useReveal();
  const count = hunt.found.length;

  // a new letter arrives a second after its catch, when the digits have gone
  const [arrived, setArrived] = useState(0);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setArrived(count), fresh && !still ? 1000 : 0);
    return () => clearTimeout(timer);
  }, [count, fresh]);
  // forgotten after a restart, or the next catch would show before its time
  if (arrived > count) setArrived(count);
  const shown = fresh ? Math.min(arrived, count) : count;
  const all = shown === WORD.length;

  useEffect(() => {
    const { from } = handOver;
    handOver.from = null;
    if (all && from && (document.activeElement === from || document.activeElement === document.body))
      document.querySelector<HTMLElement>("#loose button")?.focus();
  }, [shown, all]);

  // Solved or restarted in another tab while focus is here: it moves to the logo, as the
  // tray or its letters go. A removed button has already lost focus, so that it had it is
  // remembered.
  const tray = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  useLayoutEffect(() => {
    if (!held.current || (!hunt.solved && count === WORD.length)) return;
    const now = document.activeElement;
    if (now === document.body || tray.current?.contains(now)) document.querySelector<HTMLElement>(".logo")?.focus({ preventScroll: true });
    held.current = false;
  }, [hunt.solved, count]);

  // The browser does not scroll for something already partly in view, so scroll padding alone
  // leaves a focused control half under the header or the tray.
  useEffect(() => {
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      // never for a mouse or a touch: scrolling before the release would lose the click
      if (!target.matches(":focus-visible") || target.closest("header, #tray")) return;
      setTimeout(() => {
        if (document.activeElement !== target) return; // focus has moved on
        const element = target.getBoundingClientRect();
        const header = document.querySelector("header")?.getBoundingClientRect();
        const tray = document.getElementById("tray")?.getBoundingClientRect(); // all zeros while hidden
        const under = header?.bottom ?? 0;
        const height = document.documentElement.clientHeight;
        let { from, to } = { from: under, to: height };
        if (tray?.height) {
          const free = room(under, tray, height);
          from = free.from;
          if (element.left < tray.right && element.right > tray.left) to = free.to;
        }
        const top = nudge(element.top, element.bottom, from, to);
        if (top) scrollBy({ top, behavior: "instant" });
      });
    };
    // which of pointer and Tab came last, for the stylesheet's scroll padding
    const root = document.documentElement;
    const pointed = () => root.setAttribute("data-pointer", "");
    const tabbed = (event: KeyboardEvent) => {
      if (event.key === "Tab") root.removeAttribute("data-pointer");
    };
    document.addEventListener("focusin", onFocus);
    addEventListener("pointerdown", pointed, true);
    addEventListener("keydown", tabbed, true);
    return () => {
      document.removeEventListener("focusin", onFocus);
      removeEventListener("pointerdown", pointed, true);
      removeEventListener("keydown", tabbed, true);
      root.removeAttribute("data-pointer");
    };
  }, []);

  // where keyboard focus goes once a used button has gone
  const next = useRef<string>(null);
  useEffect(() => {
    if (!next.current) return;
    document.querySelector<HTMLElement>(hunt.solved ? ".logo" : next.current)?.focus({ preventScroll: true });
    next.current = null;
  }, [hunt]);

  const place = (moth: number) => {
    next.current = "#loose button";
    act({ type: "place", moth });
  };
  const takeBack = (slot: number) => {
    next.current = `#loose [data-moth="${hunt.placed[slot]}"]`;
    act({ type: "takeBack", slot });
  };

  return (
    <div
      ref={tray}
      id="tray"
      className={all ? undefined : "few"}
      role="region"
      aria-label="Caught moths"
      // the last letter is seen in its place before the reveal takes over
      hidden={!ready || !shown || (hunt.solved && reveal !== "due")}
      onFocus={() => (held.current = true)}
      onBlur={(event) => {
        // a click elsewhere gives focus up; a control that was removed or hidden did not
        const left = event.target;
        const box = event.currentTarget;
        setTimeout(() => {
          if (left.isConnected && !box.hidden && !box.contains(document.activeElement)) held.current = false;
        });
      }}
    >
      {/* the message counts what has arrived, not what is still on its way */}
      <p id="say" aria-live="polite">
        {trayMessage({ ...hunt, found: hunt.found.slice(0, shown) }, wrong)}
      </p>
      <div id="slots" className="rowl">
        {[...WORD].map((_, slot) => {
          if (!all) {
            const moth = slot < shown ? hunt.found[slot] : undefined;
            return (
              <div key={slot} className="cell mir">
                {moth === undefined ? <i /> : <Glyph moth={moth} />}
              </div>
            );
          }
          const moth = hunt.placed[slot];
          return moth === undefined ? (
            <div key={slot} className="cell">
              <i />
            </div>
          ) : (
            <button key={slot} type="button" className="cell" aria-label={`Take back ${WORD[moth]}`} onClick={() => takeBack(slot)}>
              <Glyph moth={moth} />
            </button>
          );
        })}
      </div>
      {all && (
        <div id="loose" className="rowl">
          {hunt.found
            .filter((moth) => !hunt.placed.includes(moth))
            .map((moth) => (
              <button key={moth} type="button" data-moth={moth} className="cell mir" aria-label={`Place ${WORD[moth]}`} onClick={() => place(moth)}>
                <Glyph moth={moth} />
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
