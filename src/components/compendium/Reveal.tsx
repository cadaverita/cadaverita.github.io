"use client";

import { useCallback, useEffect, useRef } from "react";
import { NAME } from "@/lib/hunt";
import { startReveal } from "@/lib/reveal";
import { onlySkip } from "@/lib/skip";
import { useReveal } from "./HuntProvider";

// A modal dialog, so the page behind cannot be reached while it plays.
function Show({ onEnd }: { onEnd: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const skip = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const box = dialog.current;
    const root = document.documentElement;
    const tab = () => document.getElementById("secret")?.getBoundingClientRect();
    if (!box || !canvas.current || !tab()) return onEnd();
    try {
      box.showModal();
    } catch {
      return onEnd();
    }
    skip.current?.focus({ preventScroll: true });
    const at = { left: scrollX, top: scrollY };
    const path = location.pathname;
    // The page's scroll bar goes while this plays, its room kept so that nothing moves. A bar
    // that lies over the page takes no room, so none is kept for it.
    const bar = innerWidth > root.clientWidth;
    root.style.overflow = "hidden";
    if (bar) root.style.scrollbarGutter = "stable";
    const target = tab()!;

    const stop = startReveal(canvas.current, {
      word: NAME,
      font: getComputedStyle(box).getPropertyValue("--font-jacquard-24").trim(),
      target,
      retarget: () => tab() ?? target,
      still: matchMedia("(prefers-reduced-motion: reduce)").matches,
      onDone: onEnd,
    });

    const key = onlySkip(skip.current, onEnd);
    const hold = (event: Event) => event.preventDefault();
    addEventListener("keydown", key, true);
    box.addEventListener("wheel", hold, { passive: false });
    box.addEventListener("touchmove", hold, { passive: false });
    box.addEventListener("mousedown", hold); // focus stays on Skip
    addEventListener("popstate", onEnd);
    addEventListener("pagehide", onEnd);

    return () => {
      stop();
      removeEventListener("keydown", key, true);
      box.removeEventListener("wheel", hold);
      box.removeEventListener("touchmove", hold);
      box.removeEventListener("mousedown", hold);
      removeEventListener("popstate", onEnd);
      removeEventListener("pagehide", onEnd);
      box.close();
      root.style.overflow = "";
      root.style.scrollbarGutter = "";
      // another page has its own place
      if (location.pathname === path) scrollTo({ ...at, behavior: "instant" });
    };
  }, [onEnd]);

  return (
    // onCancel: the browser's own way of closing a dialog, such as the back button on a phone
    <dialog
      ref={dialog}
      id="reveal"
      aria-label={NAME}
      onCancel={(event) => {
        event.preventDefault();
        onEnd();
      }}
      // closed by something else: end, or it would go on swallowing keys
      onClose={(event) => {
        if (!event.currentTarget.open) onEnd();
      }}
    >
      <canvas ref={canvas} id="fx" aria-hidden="true" />
      <button ref={skip} id="skip" type="button" onClick={onEnd}>
        Skip
      </button>
    </dialog>
  );
}

// Plays once, in the tab where the word was spelled, half a second after the last letter.
export default function Reveal() {
  const { reveal, setReveal } = useReveal();
  const onEnd = useCallback(() => setReveal("no"), [setReveal]);

  useEffect(() => {
    if (reveal !== "due") return;
    const timer = setTimeout(() => setReveal("playing"), 500);
    // left before it began: it is not saved up for the way back
    const cancel = () => {
      clearTimeout(timer);
      setReveal("no");
    };
    addEventListener("popstate", cancel);
    addEventListener("pagehide", cancel);
    return () => {
      clearTimeout(timer);
      removeEventListener("popstate", cancel);
      removeEventListener("pagehide", cancel);
    };
  }, [reveal, setReveal]);

  return reveal === "playing" ? <Show onEnd={onEnd} /> : null;
}
