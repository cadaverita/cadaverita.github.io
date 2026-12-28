"use client";

import { useState, type FocusEvent, type KeyboardEvent } from "react";
import { families } from "@/content/skills";
import { BAND, HALF_SLOT, VIEW_BOX, nameRows, ring, runePath, runeTransform, skillNamed } from "@/lib/runes";

const LINE = 22; // between the two lines of a long name

// Rounded so the server and every browser write the same numbers.
const n = (v: number) => Math.round(v * 100) / 100;
const spot = (angle: number, r: number) => `${n(360 + Math.cos(angle) * r)} ${n(275 + Math.sin(angle) * r)}`;

// A rune's tap area: its whole slice of the band, so neighbors never cover each other.
const wedge = (angle: number) => {
  const [from, to] = [angle - HALF_SLOT, angle + HALF_SLOT];
  const { inner, outer } = BAND;
  return `M${spot(from, inner)}L${spot(from, outer)}A${outer} ${outer} 0 0 1 ${spot(to, outer)}L${spot(to, inner)}A${inner} ${inner} 0 0 0 ${spot(from, inner)}Z`;
};

// Each family's name curves outside its own runes, the right way up above and below.
const arcs = families.map(({ name, skills }) => {
  const mid = (skillNamed(skills[0]).angle + skillNamed(skills[skills.length - 1]).angle) / 2;
  const low = Math.sin(mid) > 0;
  const r = low ? 245 : 225;
  const wide = 0.95;
  const [from, to] = low ? [mid + wide, mid - wide] : [mid - wide, mid + wide];
  return { name, skills, d: `M${spot(from, r)}A${r} ${r} 0 0 ${low ? 0 : 1} ${spot(to, r)}` };
});

type Props = {
  lit: string[]; // the skills whose names show
  sigils: { key: string; d: string }[];
  onPick: (name: string) => void;
};

export default function WorksRing({ lit, sigils, onPick }: Props) {
  const [hovered, setHovered] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const rows = nameRows(lit, focused, hovered);

  const press = (event: KeyboardEvent, name: string) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onPick(name);
  };
  // only the keyboard's focus shows a name, not the focus a click leaves behind
  const focus = (event: FocusEvent, name: string) => {
    if (event.currentTarget.matches(":focus-visible")) setFocused(name);
  };

  return (
    <div className="ring">
      <svg id="rg" viewBox={VIEW_BOX} role="group" aria-label="Ring of skills">
        <defs>
          <radialGradient id="dark">
            <stop offset=".86" stopColor="#020000" />
            <stop offset="1" stopColor="#020000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="360" cy="275" r="294" fill="url(#dark)" />
        <circle cx="360" cy="275" r="212" fill="#020000" stroke="#30060c" />
        <circle cx="360" cy="275" r="166" fill="none" stroke="#30060c" />
        {sigils.map(({ key, d }) => (
          <path key={key} className="sg" pathLength={1} d={d} />
        ))}
        {arcs.map(({ name, skills, d }, i) => (
          <g key={name}>
            <path id={`arc${i}`} fill="none" d={d} />
            <text className={skills.some((s) => lit.includes(s)) ? "fam on" : "fam"} textAnchor="middle">
              <textPath href={`#arc${i}`} startOffset="50%">
                {name}
              </textPath>
            </text>
          </g>
        ))}
        <g id="ks">
          {ring.map((skill) => {
            const { name, angle } = skill;
            const side = Math.cos(angle);
            const x = n(360 + side * 260);
            const { lines, middle } = rows[name];
            return (
              <g
                key={name}
                className={lit.includes(name) ? "k on" : "k"}
                role="button"
                tabIndex={0}
                aria-label={name}
                onClick={() => onPick(name)}
                onKeyDown={(event) => press(event, name)}
                onPointerEnter={() => setHovered(name)}
                onPointerLeave={() => setHovered(undefined)}
                onFocus={(event) => focus(event, name)}
                onBlur={() => setFocused(undefined)}
              >
                <path className="hit" d={wedge(angle)} fill="transparent" />
                <path className="rune" d={runePath(skill)} transform={runeTransform(skill)} />
                <text textAnchor={Math.abs(side) < 0.05 ? "middle" : side > 0 ? "start" : "end"}>
                  {lines.map((line, i) => (
                    <tspan key={line} x={x} y={n(middle + (i - (lines.length - 1) / 2) * LINE + 7)}>
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
