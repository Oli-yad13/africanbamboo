"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The ecosystem as rings round the farmers: each strand of the series a
 * ring further out. The rings are drawn by a pen as the figure comes into
 * view; a strand under the pointer (in the list or on the figure) lights
 * its ring.
 */
export function HubRings({ strands }: { strands: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState(-1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.dataset.rings = "armed";
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.rings = "in";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const n = strands.length;
  const radius = (i: number) => 58 + i * 46;
  return (
    <div ref={ref} className="ib-rings">
      <svg viewBox="0 0 440 440" className="ib-rings-art" aria-hidden="true">
        <defs>
          <radialGradient id="ib-core" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#d6ebf8" />
            <stop offset="100%" stopColor="#eef3f8" />
          </radialGradient>
        </defs>
        <circle cx="220" cy="220" r={radius(0)} fill="url(#ib-core)" className="ib-rings-core" />
        {strands.map((s, i) => (
          <circle
            key={s}
            cx="220"
            cy="220"
            r={radius(i)}
            pathLength={1}
            className="ib-ring"
            data-hot={hot === i ? "" : undefined}
            style={{ ["--i" as string]: i, ["--o" as string]: 1 - i * 0.16 }}
            transform="rotate(-90 220 220)"
          />
        ))}
        {strands.map((s, i) => (
          <g key={s} className="ib-ring-dot" style={{ ["--i" as string]: i }}>
            <circle cx={220 + radius(i) * Math.cos(-Math.PI / 4)} cy={220 + radius(i) * Math.sin(-Math.PI / 4)} r="5" />
          </g>
        ))}
        <text x="220" y="216" textAnchor="middle" className="ib-rings-c">
          Farmers
        </text>
        <text x="220" y="234" textAnchor="middle" className="ib-rings-c">
          at the centre
        </text>
      </svg>
      <ol className="ib-rings-list">
        {strands.map((s, i) => (
          <li
            key={s}
            data-hot={hot === i ? "" : undefined}
            onPointerEnter={() => setHot(i)}
            onPointerLeave={() => setHot(-1)}
            style={{ ["--i" as string]: i }}
          >
            <span className="ib-rings-n">{String(i + 1).padStart(2, "0")}</span>
            <span>{s}</span>
            <span className="ib-rings-where">{i === 0 ? "the centre" : i === n - 1 ? "the outer ring" : `ring ${i + 1}`}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
