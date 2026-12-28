"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { profile } from "@/content/profile";
import { CELLS, MAP, NERVE_INKS, SOMA, cellsAt, paint } from "@/lib/nerves";
import { facts, Links, skillGroups } from "./PlainAbout";

const CENTER = "Who I am";
const CONTACT = CELLS.findIndex((c) => c.name === "Contact");
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function Skills() {
  const [shown, setShown] = useState(0);
  return (
    <>
      <div className="fams">
        {skillGroups.map((g, i) => (
          <button key={g.name} type="button" aria-pressed={i === shown} onClick={() => setShown(i)}>
            {g.name}
          </button>
        ))}
      </div>
      <div className="bits">
        {skillGroups[shown].skills.map((skill) => (
          <span key={skill}>{skill}</span>
        ))}
      </div>
    </>
  );
}

// What one cell holds; -1 is the center.
function Body({ cell }: { cell: number }) {
  const name = cell < 0 ? null : CELLS[cell].name;
  return (
    <>
      <h3>{name ?? CENTER}</h3>
      {name === null ? (
        <>
          <p className="lede">{profile.lede}</p>
          {profile.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </>
      ) : name === "Skills" ? (
        <Skills />
      ) : name === "Contact" ? (
        <>
          {profile.contact}
          <Links />
        </>
      ) : (
        facts[name].map((line) => (
          <p key={line} className="li">
            {line}
          </p>
        ))
      )}
    </>
  );
}

// The About chapter as a nervous system. `children` is the same chapter as plain text,
// which is all there is until this runs.
export default function NervousSystem({ children }: { children: ReactNode }) {
  const [view, setView] = useState<"map" | "plain">("map");
  const [open, setOpen] = useState(-1); // the lit cell
  const [boxed, setBoxed] = useState(-1); // the box follows once the burst has arrived

  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const plain = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef({ time: 0, open: -1, hover: null as number | null, firedAt: -9 });
  const redraw = useRef(() => {});
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const switched = useRef(false);

  useEffect(() => () => clearTimeout(wait.current), []);

  useEffect(() => {
    const map = svg.current;
    const context = canvas.current?.getContext("2d");
    if (!map || !context || !root.current) return;
    root.current.dataset.ready = ""; // shows the map where the scripting media query is unknown
    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    const draw = () => {
      if (!map.clientWidth) return; // hidden
      const block = innerWidth <= 700 ? 3 : 4;
      const scale = map.clientWidth / MAP.width / block;
      const [width, height] = [Math.ceil(MAP.paintWidth * scale), Math.ceil(MAP.paintHeight * scale)];
      const { canvas } = context;
      if (canvas.width !== width || canvas.height !== height) [canvas.width, canvas.height] = [width, height];
      canvas.style.width = `${width * block}px`;
      canvas.style.height = `${height * block}px`;

      const blocks = paint({ ...scene.current, width, height, scale, block, below: innerWidth <= 1060, still: motion.matches });
      const image = context.createImageData(width, height);
      blocks.forEach((ink, i) => image.data.set(NERVE_INKS[ink], i * 4));
      context.putImageData(image, 0, 0);

      // the buttons and labels drift with their cells
      cellsAt(motion.matches ? 0 : scene.current.time, scale).forEach(([x, y], i) => map.querySelector(`[data-cell="${i}"]`)?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`));
    };
    redraw.current = draw;

    // ten frames a second, only while the map is in view and motion is welcome
    let timer: ReturnType<typeof setInterval> | undefined;
    const restart = () => {
      clearInterval(timer);
      draw();
      if (view !== "map" || motion.matches || document.hidden) return;
      let last = performance.now();
      timer = setInterval(() => {
        const now = performance.now();
        scene.current.time += Math.min(0.2, (now - last) / 1000);
        last = now;
        draw();
      }, 100);
    };
    restart();

    const resized = new ResizeObserver(draw);
    resized.observe(map);
    addEventListener("resize", draw);
    document.addEventListener("visibilitychange", restart);
    motion.addEventListener("change", restart);
    return () => {
      clearInterval(timer);
      resized.disconnect();
      removeEventListener("resize", draw);
      document.removeEventListener("visibilitychange", restart);
      motion.removeEventListener("change", restart);
    };
  }, [view]);

  // Focus follows the switch between the two views, which also brings the top into sight.
  useEffect(() => {
    if (!switched.current) return;
    switched.current = false;
    const target = view === "plain" ? plain.current : svg.current?.querySelector<SVGGElement>('[aria-pressed="true"]');
    scrollTo(0, 0);
    target?.focus({ preventScroll: true });
  }, [view]);

  const fire = (cell: number) => {
    Object.assign(scene.current, { open: cell, firedAt: scene.current.time });
    setOpen(cell);
    redraw.current();
    clearTimeout(wait.current);
    const reveal = () => {
      setBoxed(cell);
      // under the map, the box may start below the screen
      requestAnimationFrame(() => {
        const top = box.current?.getBoundingClientRect().top ?? 0;
        if (innerWidth <= 1060 && top > innerHeight * 0.72) scrollBy({ top: top - innerHeight * 0.55, behavior: still() ? "auto" : "smooth" });
      });
    };
    if (still()) reveal();
    else wait.current = setTimeout(reveal, 420);
  };
  const point = (cell: number | null) => {
    scene.current.hover = cell;
    redraw.current();
  };

  const button = (cell: number, [x, y]: [number, number]) => (
    <g
      key={cell}
      className={cell === open ? "cel on" : "cel"}
      data-cell={cell < 0 ? undefined : cell}
      transform={`translate(${x} ${y})`}
      role="button"
      tabIndex={0}
      aria-label={cell < 0 ? CENTER : CELLS[cell].name}
      aria-pressed={cell === open}
      onClick={() => fire(cell)}
      onKeyDown={(event: KeyboardEvent) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (!event.repeat) fire(cell);
      }}
      onPointerEnter={() => point(cell)}
      onPointerLeave={() => point(null)}
    >
      {/* the focus ring: red dashes on a wider black band, so it shows on the red of a cell */}
      <g className="halo">
        <circle r={cell < 0 ? 70 : 34} />
        <circle r={cell < 0 ? 70 : 34} />
      </g>
      <circle r={cell < 0 ? 60 : 46} fill="transparent" />
      {cell >= 0 && <text y="52">{CELLS[cell].name}</text>}
    </g>
  );

  return (
    <div className="nervous" data-view={view} ref={root}>
      <div id="mind">
        <div id="map">
          <canvas id="pixels" ref={canvas} aria-hidden="true" />
          <svg id="nerves" ref={svg} viewBox={`0 0 ${MAP.width} ${MAP.height}`} role="group" aria-label="A nervous system. Each cell opens part of this page.">
            {button(-1, SOMA)}
            {CELLS.map((c, i) => button(i, c.at))}
          </svg>
        </div>
        <div id="cell" ref={box}>
          <div id="cellbody" key={boxed}>
            <Body cell={boxed} />
          </div>
          {/* the contact box has them already */}
          {boxed !== CONTACT && (
            <p>
              <Links />
            </p>
          )}
        </div>
      </div>
      <div id="plain" ref={plain} tabIndex={-1}>
        {children}
      </div>
      <button
        id="plainly"
        type="button"
        onClick={() => {
          switched.current = true;
          setView(view === "map" ? "plain" : "map");
        }}
      >
        {view === "map" ? "Read it all as plain text" : "Back to the nervous system"}
      </button>
    </div>
  );
}
