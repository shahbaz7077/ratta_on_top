"use client";

import { useEffect, useRef, useState } from "react";
import Sidebar from "./Sidebar";
import { MenuIcon } from "./Icons";

// Graph ke nodes (x, y) aur un ke beech connections (index pairs)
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

function GraphBackground() {
  const svgRef = useRef<SVGSVGElement>(null);
  const nodeRefs = useRef<(SVGGElement | null)[]>([]);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const cursorRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const host = svg?.parentElement; // header
    if (!svg || !host) return;

    const RADIUS = 200; // cursor ka asar kitni door tak
    const PULL = 0.5; // kitna kheenchen (0 se 1)
    const EASE = 0.12; // smoothness

    const pos = NODES.map(([x, y]) => ({ x, y }));
    let pointer: { x: number; y: number } | null = null;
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
          if (d < RADIUS && d > 0) {
            const f = (1 - d / RADIUS) * PULL;
            tx = bx + dx * f;
            ty = by + dy * f;
          }
        }

        const p = pos[i];
        p.x += (tx - p.x) * EASE;
        p.y += (ty - p.y) * EASE;
        if (Math.abs(tx - p.x) > 0.05 || Math.abs(ty - p.y) > 0.05) moving = true;

        nodeRefs.current[i]?.setAttribute(
          "transform",
          `translate(${p.x - bx} ${p.y - by})`
        );
      });

      EDGES.forEach(([a, b], i) => {
        const l = lineRefs.current[i];
        if (!l) return;
        l.setAttribute("x1", String(pos[a].x));
        l.setAttribute("y1", String(pos[a].y));
        l.setAttribute("x2", String(pos[b].x));
        l.setAttribute("y2", String(pos[b].y));
      });

      const c = cursorRef.current;
      if (c) {
        if (pointer) {
          c.setAttribute("cx", String(pointer.x));
          c.setAttribute("cy", String(pointer.y));
        }
        c.setAttribute("opacity", pointer ? "0.55" : "0");
      }

      raf = moving || pointer ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    // Screen coordinates ko SVG coordinates mein badalna
    const toSvg = (e: PointerEvent) => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return null;
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
      return { x: pt.x, y: pt.y };
    };

    const onMove = (e: PointerEvent) => {
      pointer = toSvg(e);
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
      <defs>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fb923c" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Cursor glow */}
      <circle
        ref={cursorRef}
        r="70"
        fill="url(#glow)"
        opacity="0"
        style={{ transition: "opacity 0.3s" }}
      />

      {/* Lines */}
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
          stroke="#4ade80"
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        >
          <animate
            attributeName="stroke-dashoffset"
            from="0"
            to="-20"
            dur={`${2 + (i % 4) * 0.5}s`}
            repeatCount="indefinite"
          />
        </line>
      ))}

      {/* Nodes */}
      {NODES.map(([x, y], i) => {
        const accent = i % 3 === 0;
        return (
          <g
            key={i}
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
          >
            {accent && <circle cx={x} cy={y} r="16" fill="url(#glow)" />}
            <circle
              cx={x}
              cy={y}
              r="4"
              fill={accent ? "#fb923c" : "#86efac"}
              fillOpacity={accent ? 1 : 0.85}
            >
              <animate
                attributeName="r"
                values="3;6;3"
                dur={`${2 + (i % 5) * 0.6}s`}
                begin={`${(i % 4) * 0.4}s`}
                repeatCount="indefinite"
              />
            </circle>
          </g>
        );
      })}
    </svg>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  // Website khulte hi backend ko jaga do (Render free plan)
  useEffect(() => {
    const url = `${process.env.NEXT_PUBLIC_API_URL}/health`;
    const ping = () => fetch(url).catch(() => {});
    ping();
    const id = setInterval(ping, 10 * 60 * 1000); // har 10 minute
    return () => clearInterval(id);
  }, []);

  return (
    <div className="h-dvh flex flex-col bg-gradient-to-br from-green-50 via-white to-orange-50">
      <header className="relative h-28 md:h-40 shrink-0 flex items-center justify-center overflow-hidden bg-gradient-to-br from-green-950 via-green-800 to-emerald-700 shadow-lg">
        <GraphBackground />

        {/* Neeche orange line */}
        <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-orange-400 to-transparent" />

        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="md:hidden absolute left-2 top-3 z-20 p-2 text-white rounded-lg bg-black/20 active:bg-green-600"
        >
          <MenuIcon />
        </button>

        <div className="relative z-10 px-12 text-center pointer-events-none">
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-[0.15em] md:tracking-[0.3em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
            NOTES FOR <span className="text-orange-400">RATTA</span>
          </h1>
          <p className="mt-1 md:mt-2 text-[10px] sm:text-xs md:text-sm tracking-widest text-green-100/90 uppercase">
            Past papers · Solved papers · Notes
          </p>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar open={open} onClose={() => setOpen(false)} />
        <main className="flex-1 h-full overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}