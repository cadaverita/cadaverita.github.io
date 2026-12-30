"use client";

import { useEffect, useState } from "react";
import { projects } from "@/content/projects";
import { sigilPath } from "@/lib/runes";
import HiddenMoth from "./HiddenMoth";
import ProjectList from "./ProjectList";
import ProjectPanel from "./ProjectPanel";
import WorksRing from "./WorksRing";

type Choice = {
  index: number; // the project shown, or the last one shown
  skill: string | null;
  drawn: number; // counts selections, so sigils draw themselves again
  refocus: number;
};

// The one place that knows what is selected on Works.
export default function Works() {
  const [pick, setPick] = useState<Choice>({ index: 0, skill: null, drawn: 0, refocus: 0 });
  const { index, skill, drawn, refocus } = pick;

  // The project named in the address. Read after the first drawing, which the server
  // made without knowing it. An unknown name gives the first project.
  useEffect(() => {
    let own: unknown; // what Next keeps in this page's history entries
    const read = () => {
      // A hash typed by hand makes an entry without it, and Next would not come back
      // to such an entry from another page.
      if (history.state) own = history.state;
      else if (own) history.replaceState(own, "");
      const slug = location.hash.slice(1);
      const found = Math.max(0, projects.findIndex((p) => p.slug === slug));
      setPick((p) => ({ ...p, index: found, skill: null, drawn: p.drawn + 1 }));
    };
    const first = setTimeout(read);
    addEventListener("hashchange", read);
    addEventListener("popstate", read);
    return () => {
      clearTimeout(first);
      removeEventListener("hashchange", read);
      removeEventListener("popstate", read);
    };
  }, []);

  // `inPanel`: the button used is part of what is about to be replaced, so focus moves to the new title
  const showProject = (next: number, inPanel = false) => {
    // replaced, not pushed: no scrolling and no history entry for every click
    history.replaceState(null, "", `#${projects[next].slug}`);
    setPick((p) => ({ index: next, skill: null, drawn: p.drawn + 1, refocus: p.refocus + (inPanel ? 1 : 0) }));
  };
  const showSkill = (name: string, inPanel = false) =>
    setPick((p) => ({ ...p, skill: name, drawn: p.drawn + 1, refocus: p.refocus + (inPanel ? 1 : 0) }));

  const chosen = projects.filter((p, i) => (skill === null ? i === index : p.skills.includes(skill)));

  return (
    <>
      <div id="desk">
        <div id="text">
          <h2>Works</h2>
          <HiddenMoth moth={5} spot={2} />
          <ProjectPanel
            index={index}
            skill={skill}
            refocus={refocus}
            onStep={(next) => showProject(next)}
            onProject={(next) => showProject(next, true)}
            onSkill={(name) => showSkill(name, true)}
          />
        </div>
        <div id="ringbox">
          <WorksRing
            lit={skill === null ? projects[index].skills : [skill]}
            sigils={chosen.map((p) => ({ key: `${p.slug} ${drawn}`, d: sigilPath(p.skills) }))}
            onPick={showSkill}
          />
          <HiddenMoth moth={1} spot={0} />
          <HiddenMoth moth={1} spot={1} />
          <HiddenMoth moth={1} spot={2} />
        </div>
      </div>
      <ProjectList current={skill === null ? index : null} onPick={showProject} />
      <HiddenMoth moth={5} spot={0} />
      <HiddenMoth moth={5} spot={1} />
    </>
  );
}
