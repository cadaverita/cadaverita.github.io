"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { COVER_ID, DOOR_KEY, PLACE_KEY, RING_KEY, STUCK, readReturn, withTimeout } from "@/lib/doorstep";
import { readText, writeText } from "@/lib/storage";
import "./door.css";

const PLACE = "/compendium/";
const REACH = 170;
const PATIENCE = 4000;

// The eating, and everything it needs, stays out of the page until the moth is near.
const loadGate = () => import("./gate");
const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const nextFrame = () => new Promise((done) => requestAnimationFrame(done));

// By keyboard the moth can be pressed while the page is still scrolling smoothly to it. One jump
// ends that scroll, but what it had yet to deliver is still added, so the moth is brought back
// until the page has held still for two frames.
async function holdStill(moth: HTMLElement) {
  const center = () => moth.scrollIntoView({ block: "center", behavior: "instant" });
  for (let held = 0, frames = 0; held < 2 && frames < 30; frames++) {
    const at = scrollY;
    await nextFrame();
    if (scrollY === at) held++;
    else {
      held = 0;
      center();
    }
  }
  const { top, bottom } = moth.getBoundingClientRect();
  if (top < 0 || bottom > innerHeight) center();
}

// The visitor is back: the page is put where they left it, and the holes close.
async function comeBack(cover: HTMLElement, moth: HTMLElement, isGone: () => boolean) {
  const at = readReturn(cover.dataset.at ?? null) ?? 0;
  const covered = () => cover.isConnected && cover.textContent !== "";
  const go = () => scrollTo({ top: at, behavior: "instant" });
  if (document.readyState === "loading") await new Promise((done) => document.addEventListener("DOMContentLoaded", done, { once: true }));
  if (isGone()) return;
  // The cover came off by itself, so the page has been in view: leave a reader where they are.
  if (!covered()) {
    if (scrollY === 0) go();
    return cover.remove();
  }
  go();
  const gate = isStill() ? null : await withTimeout(loadGate(), PATIENCE).catch(() => null);
  // the sections now in view show themselves, unseen
  for (let i = 0; i < 3; i++) await nextFrame();
  if (isGone()) return;
  if (covered()) {
    go();
    if (gate && gate !== "late") gate.mend(moth);
    // On a new page the browser cannot tell whether a focus ring is wanted: it is for someone
    // who came back by keyboard. From the next key on, the browser decides again.
    moth.setAttribute("data-back", readText("sessionStorage", RING_KEY) === "yes" ? "keys" : "pointer");
    addEventListener("keydown", () => moth.removeAttribute("data-back"), { once: true, capture: true });
    moth.focus({ preventScroll: true });
  }
  cover.remove();
}

// One moth beside a label. It looks like nothing much, and it is the way in.
export default function MothDoor({ children }: { children: ReactNode }) {
  const button = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);
  const stuck = useRef<ReturnType<typeof setTimeout>>(undefined);
  const free = useCallback(() => {
    clearTimeout(stuck.current);
    busy.current = false;
  }, []);

  useEffect(() => {
    const moth = button.current;
    if (!moth) return;
    let gone = false;
    let frame = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;
    let pointer = [0, 0];

    // once it has been through, the moth stays lit
    const mark = () => moth.toggleAttribute("data-known", readText("localStorage", DOOR_KEY) === "open");

    const shine = () => {
      frame = 0;
      const box = moth.getBoundingClientRect();
      const away = Math.hypot(box.left + box.width / 2 - pointer[0], box.top + box.height / 2 - pointer[1]);
      moth.toggleAttribute("data-lit", away < REACH);
    };
    const move = (event: PointerEvent) => {
      pointer = [event.clientX, event.clientY];
      if (!frame) frame = requestAnimationFrame(shine);
    };

    // what lies behind the page is fetched once the page itself has finished and is at rest
    const prepare = () => {
      clearTimeout(idle);
      const load = () => {
        if (!gone && !busy.current && !isStill()) loadGate().then((gate) => gate.prepare(PLACE)).catch(() => {});
      };
      if (document.readyState !== "complete") return addEventListener("load", prepare, { once: true });
      if ("requestIdleCallback" in window) requestIdleCallback(load, { timeout: 1500 });
      else idle = setTimeout(load, 300);
    };

    const watch = new IntersectionObserver(
      (entries) => {
        removeEventListener("pointermove", move);
        removeEventListener("pointerdown", move);
        if (!entries[entries.length - 1].isIntersecting) return; // the newest comes last
        addEventListener("pointermove", move, { passive: true });
        addEventListener("pointerdown", move, { passive: true });
        prepare();
      },
      { rootMargin: "300px" },
    );
    watch.observe(moth);

    // Restored by the Back button: `gate` has already put the page right.
    const woken = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      free();
      mark();
      prepare();
    };
    addEventListener("pageshow", woken);

    mark();
    const cover = document.getElementById(COVER_ID);
    if (cover) comeBack(cover, moth, () => gone);

    return () => {
      gone = true;
      watch.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      removeEventListener("load", prepare);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", move);
      removeEventListener("pageshow", woken);
    };
  }, [free]);

  const open = async () => {
    const moth = button.current;
    if (!moth || busy.current) return;
    busy.current = true;
    await holdStill(moth);
    const clicked = performance.now();
    const quick = readText("localStorage", DOOR_KEY) === "open";
    const leave = () => {
      writeText("localStorage", DOOR_KEY, "open");
      writeText("sessionStorage", PLACE_KEY, String(Math.round(scrollY)));
      moth.setAttribute("data-known", "");
      // a real navigation: the two sites share no layout, and the address must be right
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      location.assign(PLACE);
      // still here: the way was blocked, and the moth can be tried again
      stuck.current = setTimeout(free, STUCK);
    };
    if (isStill()) return leave();
    moth.setAttribute("data-lit", "");
    const gate = await withTimeout(loadGate(), PATIENCE).catch(() => "late" as const);
    if (gate === "late") return leave();
    gate.enter(moth, { place: PLACE, quick, patience: PATIENCE - (performance.now() - clicked), leave, free });
  };

  return (
    <span className="mothdoor-perch">
      <button ref={button} type="button" className="mothdoor-moth" aria-label="A moth" onClick={open}>
        {children}
      </button>
    </span>
  );
}
