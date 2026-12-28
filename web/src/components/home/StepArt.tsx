"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import "./step-art.css";

/*
 * Three small line drawings in a ring, one per approach step. When a ring
 * comes into view its lines draw in one after another, a soft wash of
 * colour settles behind them, and then each keeps one quiet motion going:
 * the sun turning and the bamboo swaying; the sprout growing as biochar
 * sinks into the soil; fibre flowing to the press as it stamps the boards.
 *
 * Every line has pathLength 1, so one dash rule draws them all. Reduced
 * motion or no script: the finished drawing, still.
 */

const d = (i: number) => ({ "--d": `${0.35 + i * 0.09}s` }) as CSSProperties;

function Ring({ label, children, wash }: { label: string; children: ReactNode; wash: ReactNode }) {
  const ref = useRef<SVGSVGElement>(null);
  const clip = `sa-clip-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.sa = "still";
      return;
    }
    const r = el.getBoundingClientRect();
    // Already on screen at load: draw straight away; otherwise arm and wait.
    el.dataset.sa = r.top < window.innerHeight && r.bottom > 0 ? "in" : "armed";
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.sa = "in";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <svg ref={ref} viewBox="0 0 200 200" role="img" aria-label={label} className="sa">
      <defs>
        <clipPath id={clip}>
          <circle cx="100" cy="100" r="91" />
        </clipPath>
      </defs>
      <g className="sa-wash" clipPath={`url(#${clip})`}>
        {wash}
      </g>
      <circle className="sa-l sa-ring" pathLength={1} cx="100" cy="100" r="92" style={d(-3)} />
      {children}
    </svg>
  );
}

/* 1. Regenerative agroforestry: bamboo and a tree on a restored slope. */
export function ArtAgroforestry({ label }: { label: string }) {
  return (
    <Ring
      label={label}
      wash={
        <>
          <rect x="0" y="0" width="200" height="200" className="sa-f sa-sky" />
          <path d="M0 132 C 50 118, 120 116, 200 128 V200 H0 Z" className="sa-f sa-green" />
          <circle cx="146" cy="58" r="11" className="sa-f sa-sun" />
        </>
      }
    >
      {/* the sun and its turning rays */}
      <circle className="sa-l" pathLength={1} cx="146" cy="58" r="10" style={d(0)} />
      <g className="sa-spin" style={{ transformOrigin: "146px 58px" }}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
          <line
            key={a}
            className="sa-l"
            pathLength={1}
            x1="146"
            y1="42"
            x2="146"
            y2="36"
            transform={`rotate(${a} 146 58)`}
            style={d(1 + i * 0.2)}
          />
        ))}
      </g>
      {/* ground and terraces */}
      <path className="sa-l" pathLength={1} d="M14 132 C 50 118, 120 116, 186 128" style={d(2)} />
      <path className="sa-l" pathLength={1} d="M30 152 C 70 144, 130 144, 172 150" style={d(3)} />
      <path className="sa-l" pathLength={1} d="M46 168 C 80 163, 120 163, 156 167" style={d(4)} />
      {/* bamboo: three culms with nodes and leaves, swaying from the base */}
      {[
        { x: 58, h: 70, k: 0 },
        { x: 68, h: 84, k: 1 },
        { x: 78, h: 62, k: 2 },
      ].map(({ x, h, k }) => (
        <g key={x} className="sa-sway" style={{ transformOrigin: `${x}px 126px`, animationDelay: `${k * -1.3}s` } as CSSProperties}>
          <path className="sa-l" pathLength={1} d={`M${x} 126 V${126 - h}`} style={d(5 + k)} />
          {[0.3, 0.55, 0.8].map((t) => (
            <path key={t} className="sa-l sa-thin" pathLength={1} d={`M${x - 3} ${126 - h * t} h6`} style={d(6 + k)} />
          ))}
          <path className="sa-l" pathLength={1} d={`M${x} ${126 - h * 0.8} q 10 -6 16 -2 q -8 4 -16 2`} style={d(7 + k)} />
          <path className="sa-l" pathLength={1} d={`M${x} ${126 - h * 0.55} q -10 -6 -16 -2 q 8 4 16 2`} style={d(7.5 + k)} />
          <path className="sa-l" pathLength={1} d={`M${x} ${126 - h} q 6 -8 12 -8 q -4 6 -12 8`} style={d(8 + k)} />
        </g>
      ))}
      {/* an indigenous tree */}
      <path className="sa-l" pathLength={1} d="M128 122 V96" style={d(9)} />
      <g className="sa-breathe" style={{ transformOrigin: "128px 96px" }}>
        <path
          className="sa-l"
          pathLength={1}
          d="M112 96 c -8 0 -10 -12 -2 -14 c -2 -10 10 -14 15 -8 c 4 -8 18 -6 17 4 c 9 1 9 14 0 15 c -2 6 -8 6 -11 3 c -5 4 -13 4 -19 0 z"
          style={d(10)}
        />
      </g>
      {/* a farmer with a hoe */}
      <circle className="sa-l" pathLength={1} cx="100" cy="104" r="3.4" style={d(11)} />
      <path className="sa-l" pathLength={1} d="M100 108 v11 m0 0 l-4 7 m4 -7 l4 7 M100 111 l6 4 l5 -10 M94 113 l6 -2" style={d(12)} />
    </Ring>
  );
}

/* 2. Forest residue to biofertilizer: residue in, biochar into the soil, a sprout up. */
export function ArtBiofertilizer({ label }: { label: string }) {
  return (
    <Ring
      label={label}
      wash={
        <>
          <rect x="0" y="0" width="200" height="200" className="sa-f sa-sky" />
          <rect x="0" y="104" width="200" height="96" className="sa-f sa-soil" />
        </>
      }
    >
      {/* the soil line and its layers */}
      <path className="sa-l" pathLength={1} d="M10 104 C 60 98, 140 98, 190 104" style={d(0)} />
      <path className="sa-l sa-dots" pathLength={1} d="M18 128 C 70 122, 130 122, 182 128" style={d(1)} />
      <path className="sa-l sa-dots" pathLength={1} d="M26 150 C 70 146, 130 146, 174 150" style={d(2)} />
      {/* residue coming in, and back round */}
      <g className="sa-flow">
        <path className="sa-l" pathLength={1} d="M46 88 C 40 70, 48 56, 62 50" style={d(3)} />
        <path className="sa-l" pathLength={1} d="M56 46 l7 4 l-4 7" style={d(4)} />
        <path className="sa-l" pathLength={1} d="M134 60 C 146 50, 160 52, 164 64" style={d(5)} />
        <path className="sa-l" pathLength={1} d="M158 60 l6 5 l2 -8" style={d(6)} />
      </g>
      {/* a cut culm piece on the left */}
      <path className="sa-l" pathLength={1} d="M40 102 V82 m-5 0 h10 M40 92 h-4" style={d(4)} />
      {/* biochar granules, sinking into the soil */}
      {[
        [62, 116],
        [84, 136],
        [118, 120],
        [140, 140],
        [72, 158],
        [128, 160],
        [100, 146],
      ].map(([x, y], i) => (
        <circle
          key={`${x}-${y}`}
          className="sa-l sa-char sa-sink"
          pathLength={1}
          cx={x}
          cy={y}
          r="2.6"
          style={{ ...d(7 + i * 0.4), animationDelay: `${i * -0.7}s` } as CSSProperties}
        />
      ))}
      {/* the sprout and its roots */}
      <g className="sa-grow" style={{ transformOrigin: "100px 104px" }}>
        <path className="sa-l" pathLength={1} d="M100 104 V64" style={d(8)} />
        <path className="sa-l" pathLength={1} d="M100 76 c -4 -10 -16 -12 -20 -8 c 6 6 14 8 20 8" style={d(9)} />
        <path className="sa-l" pathLength={1} d="M100 70 c 4 -10 16 -12 20 -8 c -6 6 -14 8 -20 8" style={d(9.5)} />
        <path className="sa-l" pathLength={1} d="M100 64 c -3 -6 0 -12 4 -14 c 1 6 -1 11 -4 14" style={d(10)} />
      </g>
      <path className="sa-l sa-thin" pathLength={1} d="M100 104 c -2 10 -10 16 -18 20 M100 104 c 2 12 10 18 16 24 M100 104 v 26 M92 116 c -6 2 -10 6 -12 10 M108 118 c 6 0 10 4 12 8" style={d(11)} />
    </Ring>
  );
}

/* 3. Low-carbon manufacturing: culms to fibre to pressed boards. */
export function ArtManufacturing({ label }: { label: string }) {
  return (
    <Ring
      label={label}
      wash={
        <>
          <rect x="0" y="0" width="200" height="200" className="sa-f sa-sky" />
          <path d="M126 118 l26 -12 l26 12 l-26 12 z" className="sa-f sa-straw" />
          <path d="M126 118 v8 l26 12 v-8 z M152 130 v8 l26 -12 v-8 z" className="sa-f sa-straw-d" />
        </>
      }
    >
      {/* two culms */}
      {[38, 50].map((x, k) => (
        <g key={x}>
          <path className="sa-l" pathLength={1} d={`M${x} 140 V${62 + k * 6}`} style={d(k)} />
          {[84, 104, 124].map((y) => (
            <path key={y} className="sa-l sa-thin" pathLength={1} d={`M${x - 3} ${y + k * 3} h6`} style={d(1 + k)} />
          ))}
          <path className="sa-l" pathLength={1} d={`M${x} ${70 + k * 6} q 8 -6 14 -4 q -6 4 -14 4`} style={d(2 + k)} />
        </g>
      ))}
      {/* arrows and fibre, flowing */}
      <g className="sa-flow">
        <path className="sa-l" pathLength={1} d="M62 104 h14 m-5 -5 l5 5 l-5 5" style={d(4)} />
        <path className="sa-l" pathLength={1} d="M110 104 h12 m-5 -5 l5 5 l-5 5" style={d(7)} />
      </g>
      <g className="sa-wave">
        {[92, 100, 108, 116].map((y, i) => (
          <path
            key={y}
            className="sa-l"
            pathLength={1}
            d={`M80 ${y} q 4 -4 8 0 t 8 0 t 8 0`}
            style={d(5 + i * 0.4)}
          />
        ))}
      </g>
      {/* the press plate above the boards */}
      <g className="sa-press">
        <path className="sa-l" pathLength={1} d="M136 62 h32 v8 h-32 z" style={d(8)} />
        <path className="sa-l" pathLength={1} d="M152 70 v12 m-4 -4 l4 4 l4 -4" style={d(9)} />
      </g>
      {/* three boards, stacked */}
      <g className="sa-stack">
        {[0, 12, 24].map((o, i) => (
          <g key={o}>
            <path className="sa-l" pathLength={1} d={`M126 ${94 + o} l26 -12 l26 12 l-26 12 z`} style={d(10 + i * 0.6)} />
            <path className="sa-l" pathLength={1} d={`M126 ${94 + o} v8 l26 12 l26 -12 v-8 M152 ${106 + o} v8`} style={d(10.3 + i * 0.6)} />
          </g>
        ))}
      </g>
      <path className="sa-l" pathLength={1} d="M70 158 C 90 152, 120 152, 140 158" style={d(12)} />
    </Ring>
  );
}
