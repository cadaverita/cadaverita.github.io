import Link from "next/link";
import { linkNamed } from "@/content/profile";
import { projectCount } from "@/content/projects";
import { newest, readEntries } from "@/lib/entries";
import { runePath, skillNamed } from "@/lib/runes";
import { SEAL } from "@/lib/seal";
import { countWord } from "@/lib/words";
import Sealed from "./Sealed";

// The cover's table of contents and the ways to write. Server only: it reads the entry files.
export default function Contents() {
  const rows = [
    { numeral: "I", title: "Works", line: `${countWord(projectCount)} projects and the rune ring` },
    { numeral: "II", title: "Diary", line: newest(readEntries("diary")).title },
    { numeral: "III", title: "Bestiary", line: newest(readEntries("bestiary")).title },
    { numeral: "IV", title: "About", line: "Education, awards, contact" },
  ];
  return (
    <>
      <ol className="toc">
        {rows.map(({ numeral, title, line }) => (
          <li key={title}>
            <Link href={`/compendium/${title.toLowerCase()}/`}>
              <span className="q">{numeral}</span>
              <b>{title}</b>
              <span className="q">{line}</span>
            </Link>
          </li>
        ))}
        <Sealed runes={SEAL.map((name) => runePath(skillNamed(name)))} />
      </ol>
      <p className="links bk">
        {["Email", "GitHub", "LinkedIn"].map(linkNamed).map(({ label, href }) => (
          <a key={label} href={href} {...(href.startsWith("https:") && { target: "_blank", rel: "noopener" })}>
            {label}
          </a>
        ))}
      </p>
    </>
  );
}
