// Everything the About chapter says, as a simple list. The nervous system's boxes are made from
// the same lists, so the two can never disagree.
import { Fragment } from "react";
import { profile } from "@/content/profile";
import { extraSkills, families, otherSkills } from "@/content/skills";
import type { CellName } from "@/lib/nerves";

// the cells that are a plain list of lines
export const facts: Record<Exclude<CellName, "Skills" | "Contact">, string[]> = {
  Now: [profile.now],
  "Open to": [profile.openTo],
  "Ask me about": [profile.askMe],
  Education: profile.education,
  Recognition: profile.recognition,
  Certifications: profile.certifications.map((c) => `${c.issuer}, ${c.name}`),
};

// each family's ring skills first, in ring order
export const skillGroups = [...families.map((f, i) => ({ name: f.name, skills: [...f.skills, ...extraSkills[i]] })), ...otherSkills];

export function Links() {
  return (
    <span className="links">
      {profile.links.map(({ label, href }) => (
        <a key={label} href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener" })}>
          {label}
        </a>
      ))}
    </span>
  );
}

export default function PlainAbout() {
  return (
    <div className="entry">
      <div>
        <p className="lede">{profile.lede}</p>
        {profile.intro.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <dl className="facts">
          {Object.entries(facts).map(([name, lines]) => (
            <Fragment key={name}>
              <dt>{name}</dt>
              <dd>
                {lines.map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </dd>
            </Fragment>
          ))}
          <dt>Skills</dt>
          <dd>
            {skillGroups.map((g) => (
              <p key={g.name} className="sk">
                <b>{g.name}</b>
                <span>{g.skills.join(", ")}</span>
              </p>
            ))}
          </dd>
          <dt>Contact</dt>
          <dd>
            {profile.contact}
            <Links />
          </dd>
        </dl>
      </div>
    </div>
  );
}
