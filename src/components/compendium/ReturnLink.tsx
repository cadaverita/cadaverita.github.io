"use client";

import type { MouseEvent } from "react";
import { BACK_KEY, RING_KEY } from "@/lib/doorstep";
import { writeText } from "@/lib/storage";

const tell = (event: MouseEvent) => {
  // opened in another tab, this one stays where it is
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  writeText("sessionStorage", BACK_KEY, "yes");
  writeText("sessionStorage", RING_KEY, event.detail === 0 ? "yes" : null);
};

// An ordinary link. The surface remembers for itself where the visitor left it. It needs
// telling that this is a return, and whether a key was pressed, to know if its focus ring is wanted.
export default function ReturnLink() {
  return (
    <p className="surfacing bk">
      {/* the surface has its own root layout, so this is a new page either way; Link would only fetch it twice */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" onClick={tell}>
        Return to the surface
      </a>
    </p>
  );
}
