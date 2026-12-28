"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type MouseEvent } from "react";
import { NAME } from "@/lib/hunt";
import { handBack, useHunt, useHuntState, useReveal } from "./HuntProvider";
import Logo from "./Logo";

const chapters = ["Works", "Diary", "Bestiary", "About"];
const SEALED = "/compendium/v/";

export default function Header() {
  const path = usePathname();
  const { hunt } = useHunt();
  const { ready } = useHuntState();
  const { reveal } = useReveal();

  // the sealed chapter's tab takes focus as the reveal leaves it
  const before = useRef(reveal);
  useEffect(() => {
    if (before.current === "playing" && reveal === "no")
      (document.getElementById("secret") ?? document.querySelector<HTMLElement>(".logo"))?.focus({ preventScroll: true });
    before.current = reveal;
  }, [reveal]);

  // A link to the chapter already open goes to its plain address. Next would keep the
  // page as it is, so it is told the hash has changed. No reload, which would lose
  // whatever is only held in memory.
  const again = (event: MouseEvent, href: string) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash) history.pushState(null, "", href);
    dispatchEvent(new Event("hashchange"));
    scrollTo(0, 0);
  };
  return (
    <header>
      <div>
        <Link className="logo" href="/compendium/" aria-label="Hûr Al-‘În, home">
          <Logo />
        </Link>
        <nav aria-label="Chapters">
          {chapters.map((name) => {
            const href = `/compendium/${name.toLowerCase()}/`;
            const open = path.startsWith(href.slice(0, -1));
            return (
              <Link
                key={name}
                href={href}
                aria-current={open ? "page" : undefined}
                onClick={open ? (event) => again(event, href) : undefined}
              >
                {name}
              </Link>
            );
          })}
          {ready && hunt.solved && (
            <Link
              id="secret"
              ref={handBack}
              href={SEALED}
              // it holds its place unseen until the word has flown there
              className={reveal === "no" ? undefined : "wait"}
              aria-current={path.startsWith(SEALED.slice(0, -1)) ? "page" : undefined}
              onClick={path.startsWith(SEALED.slice(0, -1)) ? (event) => again(event, SEALED) : undefined}
            >
              {NAME}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
