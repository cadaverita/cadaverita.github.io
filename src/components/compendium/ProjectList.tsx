"use client";

import type { KeyboardEvent, MouseEvent } from "react";
import { projects } from "@/content/projects";
import { sigilBox, sigilPath } from "@/lib/runes";
import { ProjectLinks } from "./ProjectPanel";

type Props = {
  current: number | null;
  onPick: (index: number) => void;
};

export default function ProjectList({ current, onPick }: Props) {
  const open = (event: MouseEvent, index: number) => {
    // leave "open in a new tab" and the like to the browser
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onPick(index);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  };
  // links answer to Enter by themselves; Space is added
  const press = (event: KeyboardEvent<HTMLAnchorElement>) => {
    if (event.key !== " ") return;
    event.preventDefault();
    event.currentTarget.click();
  };

  return (
    <>
      <div id="list">
        {projects.map((project, i) => (
          <a
            key={project.slug}
            href={`#${project.slug}`}
            className={project.featured ? "work lead" : "work"}
            aria-current={current === i ? "true" : undefined}
            onClick={(event) => open(event, i)}
            onKeyDown={press}
          >
            <svg viewBox={sigilBox(project.skills)} aria-hidden="true">
              <path vectorEffect="non-scaling-stroke" d={sigilPath(project.skills)} />
            </svg>
            <span>
              <b>{project.title}</b>
              <span className="q">{project.summary}</span>
            </span>
          </a>
        ))}
      </div>
      {/* without JavaScript the ring and panel do nothing, so every project is written out here */}
      <noscript>
        <style>{"#desk{min-height:0}#ringbox,#panel,#turn{display:none}"}</style>
        {projects.map((project) => (
          <article key={project.slug} id={project.slug} className="plain-work">
            {project.award && <p className="red">{project.award}</p>}
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <p className="q">Made with: {[...project.skills, ...project.also].join(", ")}</p>
            <ProjectLinks project={project} />
          </article>
        ))}
      </noscript>
    </>
  );
}
