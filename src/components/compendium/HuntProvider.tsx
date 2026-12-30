"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { cleanHunt, emptyHunt, huntStep, recallHunt, revealAfter, type Hunt, type HuntAction, type Reveal } from "@/lib/hunt";
import { cleanPerches, movePerches, rollPerches } from "@/lib/perches";
import { readJson, writeJson } from "@/lib/storage";

const KEY = "hur-moths"; // every project at this web address shares one memory
const PERCHES = "hur-perches";

// null when nothing is saved, undefined when memory cannot be read
const saved = () => readJson(KEY, (value) => (value === undefined ? undefined : value === null ? null : cleanHunt(value)));

type State = {
  hunt: Hunt;
  perches: number[]; // where each moth sits, for as long as this hunt lasts
  wrong: boolean; // the last word spelled was not the word
  ready: boolean; // saved progress has been read
  fresh: boolean; // the last change was made in this tab, not read from memory
  reveal: Reveal; // only ever owed in the tab where the word was spelled
};

const unread: State = { hunt: emptyHunt, perches: [], wrong: false, ready: false, fresh: false, reveal: "no" };
type Context = State & { act: (a: HuntAction) => void; setReveal: (reveal: State["reveal"]) => void };
const HuntContext = createContext<Context>({ ...unread, act: () => {}, setReveal: () => {} });

export function useHunt(): { hunt: Hunt; wrong: boolean; act: (a: HuntAction) => void } {
  const { hunt, wrong, act } = useContext(HuntContext);
  return { hunt, wrong, act };
}

// Until `ready`, the hunt looks empty, so nothing that depends on it should be drawn.
export function useHuntState(): Pick<State, "ready" | "fresh" | "perches"> {
  const { ready, fresh, perches } = useContext(HuntContext);
  return { ready, fresh, perches };
}

export function useReveal(): Pick<Context, "reveal" | "setReveal"> {
  const { reveal, setReveal } = useContext(HuntContext);
  return { reveal, setReveal };
}

// A ref for a control the hunt can take away: if it goes while focused, focus goes to the logo.
export const handBack = (node: HTMLElement | null) => () => {
  if (node && document.activeElement === node)
    queueMicrotask(() => document.querySelector<HTMLElement>(".logo")?.focus({ preventScroll: true }));
};

export default function HuntProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(unread);
  const latest = useRef(unread); // for two actions before a new drawing
  const unsaved = useRef(false); // the last write did not stick

  const put = useCallback((next: State) => {
    latest.current = next;
    setState(next);
  }, []);

  useEffect(() => {
    // after the first drawing, which the server made without knowing the progress
    const first = setTimeout(() => {
      let perches = readJson(PERCHES, cleanPerches);
      if (!perches) writeJson(PERCHES, (perches = rollPerches()));
      put({ hunt: readJson(KEY, cleanHunt), perches, wrong: false, ready: true, fresh: false, reveal: "no" });
    });

    // Another tab may have caught, solved or restarted. Memory is read again, because a
    // notice can arrive late and a sleeping page gets none.
    const refresh = () => {
      const { hunt, ready } = latest.current;
      if (!ready) return;
      const perches = readJson(PERCHES, cleanPerches);
      if (perches && perches.join() !== latest.current.perches.join()) put({ ...latest.current, perches });
      const next = recallHunt(hunt, saved(), unsaved.current);
      if (next.solved === hunt.solved && next.found.join() === hunt.found.join()) return;
      put({ ...latest.current, hunt: next, wrong: false, ready: true, fresh: false, reveal: "no" });
    };
    const changed = (event: StorageEvent) => {
      if (event.key === KEY || event.key === PERCHES || event.key === null) refresh();
    };
    const woken = (event: PageTransitionEvent) => {
      if (event.persisted) refresh();
    };
    const seen = () => {
      if (!document.hidden) refresh();
    };
    addEventListener("storage", changed);
    addEventListener("pageshow", woken);
    document.addEventListener("visibilitychange", seen);
    return () => {
      clearTimeout(first);
      removeEventListener("storage", changed);
      removeEventListener("pageshow", woken);
      document.removeEventListener("visibilitychange", seen);
    };
  }, [put]);

  const act = useCallback(
    (action: HuntAction) => {
      const now = latest.current.hunt;
      const before = action.type === "restart" ? now : recallHunt(now, saved(), unsaved.current);
      const hunt = huntStep(before, action);
      const wrong = action.type === "place" && before.placed.length > 0 && hunt.placed.length === 0;
      if (action.type === "catch" || action.type === "restart" || hunt.solved) {
        const record = { found: hunt.found, solved: hunt.solved };
        writeJson(KEY, record);
        unsaved.current = readJson(KEY, (value) => JSON.stringify(value)) !== JSON.stringify(record);
      }
      let { perches } = latest.current;
      if (action.type === "restart") writeJson(PERCHES, (perches = movePerches(perches)));
      const reveal = revealAfter(latest.current.reveal, before, hunt);
      put({ hunt, perches, wrong, ready: true, fresh: true, reveal });
    },
    [put],
  );

  const setReveal = useCallback((reveal: State["reveal"]) => put({ ...latest.current, reveal }), [put]);

  return <HuntContext.Provider value={{ ...state, act, setReveal }}>{children}</HuntContext.Provider>;
}
