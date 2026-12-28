"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { projects } from "@/content/projects";
import { point, runePath, runeTransform, sigilPath, skillNamed } from "@/lib/runes";

const featured = projects.filter((p) => p.featured);
const TURN = 8000;

// The cover's sigil, going round the featured projects. It always starts on the first,
// so the server and the browser draw the same one.
export default function BigSigil() {
  const [shown, setShown] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    // behind the moth door it stays on the first, which the real page will show
    if (hovered || focused || window !== window.top) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    // runs only while the tab is in view and motion is welcome
    const restart = () => {
      clearInterval(timer);
      if (!still.matches && !document.hidden) timer = setInterval(() => setShown((i) => (i + 1) % featured.length), TURN);
    };
    restart();
    document.addEventListener("visibilitychange", restart);
    still.addEventListener("change", restart);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", restart);
      still.removeEventListener("change", restart);
    };
  }, [hovered, focused]);

  const project = featured[shown];
  return (
    <Link
      id="big"
      href={`/compendium/works/#${project.slug}`}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <svg viewBox="130 45 460 460" aria-hidden="true">
        <circle cx="360" cy="275" r="212" fill="#020000" stroke="#30060c" />
        <circle cx="360" cy="275" r="166" fill="none" stroke="#30060c" />
        {/* keyed, so each new project draws itself */}
        <g key={project.slug}>
          <path className="sg" pathLength={1} d={sigilPath(project.skills)} />
          {project.skills.map((name) => {
            const skill = skillNamed(name);
            const [x, y] = point(skill, 162);
            return (
              <g key={name}>
                <path className="rune" d={runePath(skill)} transform={runeTransform(skill)} />
                <circle fill="#ff3a4b" cx={x.toFixed(1)} cy={y.toFixed(1)} r="4" />
              </g>
            );
          })}
        </g>
      </svg>
      <span id="bn" className="bk">
        {project.title}
      </span>
    </Link>
  );
}
