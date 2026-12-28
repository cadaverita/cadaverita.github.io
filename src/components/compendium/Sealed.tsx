"use client";

import Link from "next/link";
import { useState } from "react";
import { NAME } from "@/lib/hunt";
import { handBack, useHunt } from "./HuntProvider";

// Chapter V in the contents: its title is written in runes, and it stays shut until the hunt is solved.
// `runes` are their shapes only: which skills they stand for is for visitors to find.
export default function Sealed({ runes }: { runes: string[] }) {
  const [tried, setTried] = useState(false);
  const { hunt } = useHunt();
  const row = (
    <>
      <span className="q">V</span>
      <svg viewBox="0 0 224 38" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
        {runes.map((d, i) => (
          <path key={i} className="rune" d={d} transform={`translate(${12 + i * 32} 21)`} />
        ))}
      </svg>
    </>
  );
  return (
    <li>
      {hunt.solved ? (
        <Link ref={handBack} href="/compendium/v/" aria-label={NAME}>
          {row}
        </Link>
      ) : (
        <button ref={handBack} type="button" aria-label="Sealed chapter, its title written in runes" onClick={() => setTried(true)}>
          {row}
        </button>
      )}
      {/* always there, at its full height, so the words move nothing */}
      <p id="note" className="q" aria-live="polite">
        {tried && !hunt.solved && <span className="bk">It does not open.</span>}
      </p>
    </li>
  );
}
