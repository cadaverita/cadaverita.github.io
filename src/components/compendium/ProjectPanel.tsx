"use client";

import { useEffect, useRef } from "react";
import { projectCount, projects, type Project } from "@/content/projects";
import { families } from "@/content/skills";
import { skillNamed } from "@/lib/runes";

// Only what a project really has.
export function ProjectLinks({ project: { code, demo, writeup, images } }: { project: Project }) {
  return (
    <>
      {(code || demo || writeup) && (
        <p className="links">
          {code && <a href={code}>Code</a>}
          {demo && <a href={demo}>Demo</a>}
          {writeup && <a href={writeup}>Write-up</a>}
        </p>
      )}
      {images && (
        <div className="shots">
          {images.map((src) => (
            // the export serves images as they are, so next/image would add nothing
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="" />
          ))}
        </div>
      )}
    </>
  );
}

type Props = {
  index: number; // the project shown, or the last one shown
  skill: string | null; // set while a skill is shown instead
  refocus: number; // changes when a button that is about to disappear was used
  onStep: (index: number) => void; // Previous and Next, which stay where they are
  onProject: (index: number) => void; // a button inside the panel
  onSkill: (name: string) => void;
};

export default function ProjectPanel({ index, skill, refocus, onStep, onProject, onSkill }: Props) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (refocus) title.current?.focus({ preventScroll: true });
  }, [refocus]);

  const step = (by: number) => onStep((index + by + projects.length) % projects.length);

  const shown = () => {
    if (skill === null) {
      const project = projects[index];
      return (
        <>
          <p className="red">{project.award ?? "\u00a0"}</p>
          <h3 ref={title} tabIndex={-1}>
            {project.title}
          </h3>
          <p>{project.description}</p>
          <p className="q made-t">Made with</p>
          <div className="made">
            {project.skills.map((name) => (
              <button key={name} type="button" onClick={() => onSkill(name)}>
                {name}
              </button>
            ))}
            {project.also.map((name) => (
              <span key={name} className="q">
                {name}
              </span>
            ))}
          </div>
          <ProjectLinks project={project} />
        </>
      );
    }
    const uses = projects.flatMap((project, i) => (project.skills.includes(skill) ? [{ project, i }] : []));
    return (
      <>
        <p className="red">{families[skillNamed(skill).family - 1].name}</p>
        <h3 ref={title} tabIndex={-1}>
          {skill}
        </h3>
        <p className="q">{uses.length ? "Used in" : "Used in something sealed."}</p>
        <div className="uses">
          {uses.map(({ project, i }) => (
            <button key={project.slug} type="button" onClick={() => onProject(i)}>
              {project.title}
            </button>
          ))}
        </div>
      </>
    );
  };

  return (
    <>
      <div id="panel">{shown()}</div>
      <div id="turn">
        <button type="button" onClick={() => step(-1)}>
          Previous
        </button>
        <span id="nth" className="q">
          {skill === null ? `${index + 1} of ${projectCount}` : ""}
        </span>
        <button type="button" onClick={() => step(1)}>
          Next
        </button>
      </div>
    </>
  );
}
