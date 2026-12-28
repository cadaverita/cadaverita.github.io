"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { NAME } from "@/lib/hunt";
import { handBack, useHunt, useHuntState } from "./HuntProvider";

// Chapter V: shut until the hunt is solved. The server cannot know which, so it draws the
// shut page and leaves it unseen until the saved progress has been read.
export default function ChapterV() {
  const { hunt, act } = useHunt();
  const { ready } = useHuntState();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  // left blank on the way out, or the shut page would show in passing
  if (leaving) return <main className="page sealed" />;

  if (!hunt.solved) {
    return (
      <main className="page sealed">
        <p id="note" className="q bk" data-wait={ready ? undefined : true}>
          It does not open.
        </p>
      </main>
    );
  }

  const restart = () => {
    setLeaving(true);
    act({ type: "restart" });
    router.push("/compendium/");
    document.querySelector<HTMLElement>(".logo")?.focus({ preventScroll: true });
  };

  return (
    <main className="page sealed">
      <h2 className="bk">{NAME}</h2>
      <div>
        <p className="opening bk">something unravels</p>
      </div>
      <button ref={handBack} id="reset" type="button" className="q bk" onClick={restart}>
        Release the moths and start again
      </button>
    </main>
  );
}
