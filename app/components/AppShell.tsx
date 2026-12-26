"use client";

import { useEffect, useRef, useState } from "react";
import Sidebar from "./Sidebar";
import { MenuIcon, SunIcon, MoonIcon } from "./Icons";

const NODES: [number, number][] = [
  [60, 50], [180, 130], [300, 40], [420, 120], [540, 60],
  [660, 150], [780, 50], [900, 125], [1020, 45], [1140, 120],
  [120, 175], [360, 178], [600, 185], [840, 180], [1080, 175],
];

const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9],
  [1, 10], [3, 11], [5, 12], [7, 13], [9, 14],
  [0, 2], [2, 4], [4, 6], [6, 8], [10, 11], [11, 12], [12, 13], [13, 14],
  [1, 3], [5, 7],
];

// cursor ke qareeb nodes rubber ki tarah kheenchte hain
function GraphBackground() {
  const svgRef = useRef<SVGSVGElement>(null);
  const nodeRefs = useRef<(SVGGElement | null)[]>([]);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);

  useEffect(() => {
    const svg = svgRef.current;
    const host = svg?.parentElement;
    if (!svg || !host) return;

    const pos = NODES.map(([x, y]) => ({ x, y, vx: 0, vy: 0 }));
    let pointer: DOMPoint | null = null;
    let raf = 0;

    const tick = () => {
      let moving = false;

      NODES.forEach(([bx, by], i) => {
        let tx = bx;
        let ty = by;
        if (pointer) {
          const dx = pointer.x - bx;
          const dy = pointer.y - by;
          const d = Math.hypot(dx, dy);
          if (d < 200) {
            const f = (1 - d / 200) * 0.5;
            tx += dx * f;
            ty += dy * f;
          }
        }
        const p = pos[i];
        p.vx = (p.vx + (tx - p.x) * 0.08) * 0.82; // spring
        p.vy = (p.vy + (ty - p.y) * 0.08) * 0.82;
        p.x += p.vx;
        p.y += p.vy;
        if (Math.abs(p.vx) + Math.abs(p.vy) > 0.05) moving = true;
        nodeRefs.current[i]?.setAttribute("transform", `translate(${p.x - bx} ${p.y - by})`);
      });

      EDGES.forEach(([a, b], i) => {
        const l = lineRefs.current[i];
        l?.setAttribute("x1", String(pos[a].x));
        l?.setAttribute("y1", String(pos[a].y));
        l?.setAttribute("x2", String(pos[b].x));
        l?.setAttribute("y2", String(pos[b].y));
      });

      raf = moving ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const ctm = svg.getScreenCTM();
      if (ctm) pointer = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
      start();
    };
    const onLeave = () => {
      pointer = null;
      start();
    };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerdown", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerup", onLeave);

    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerup", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 1200 200"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {EDGES.map(([a, b], i) => (
        <line
          key={i}
          ref={(el) => {
            lineRefs.current[i] = el;
          }}
          x1={NODES[a][0]}
          y1={NODES[a][1]}
          x2={NODES[b][0]}
          y2={NODES[b][1]}
          style={{ stroke: "var(--node)" }}
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        >
          <animate attributeName="stroke-dashoffset" from="0" to="-20" dur={`${2 + (i % 4) * 0.5}s`} repeatCount="indefinite" />
        </line>
      ))}

      {NODES.map(([x, y], i) => (
        <g
          key={i}
          ref={(el) => {
            nodeRefs.current[i] = el;
          }}
        >
          {i % 3 === 0 && <circle cx={x} cy={y} r="14" style={{ fill: "var(--accent)" }} opacity="0.25" />}
          <circle cx={x} cy={y} r="4" style={{ fill: i % 3 === 0 ? "var(--accent)" : "var(--node)" }}>
            <animate attributeName="r" values="3;6;3" dur={`${2 + (i % 5) * 0.6}s`} repeatCount="indefinite" />
          </circle>
        </g>
      ))}
    </svg>
  );
}

function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {}
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  // Website khulte hi backend ko jaga do (Render free plan)
  useEffect(() => {
    const url = `${process.env.NEXT_PUBLIC_API_URL}/health`;
    const ping = () => fetch(url).catch(() => {});
    ping();
    const id = setInterval(ping, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="h-dvh flex flex-col bg-bg">
      <header
        className="relative h-28 md:h-40 shrink-0 flex items-center justify-center overflow-hidden shadow-lg"
        style={{ background: "linear-gradient(135deg, var(--shell1), var(--shell2), var(--shell3))" }}
      >
        <GraphBackground />
        <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-accent to-transparent" />

        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="bouncy md:hidden absolute left-2 top-3 z-20 p-2 text-white rounded-xl bg-white/15"
        >
          <MenuIcon />
        </button>

        <button
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          className="bouncy absolute right-2 top-3 z-20 p-2.5 text-white rounded-full bg-white/15 cursor-pointer"
        >
          <span className="block dark:hidden"><MoonIcon /></span>
          <span className="hidden dark:block"><SunIcon /></span>
        </button>

        <div className="pop-in relative z-10 px-12 text-center pointer-events-none">
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-[0.15em] md:tracking-[0.3em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
            NOTES FOR <span className="text-accent">RATTA</span>
          </h1>
          <p className="mt-1 md:mt-2 text-[10px] sm:text-xs md:text-sm tracking-widest text-white/80 uppercase">
            Past papers · Solved papers · Notes
          </p>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar open={open} onClose={() => setOpen(false)} />
        <main className="flex-1 h-full overflow-y-auto overflow-x-hidden p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}