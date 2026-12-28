"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type Stop = { label: string; body: ReactNode };

/**
 * From the hillside to the stage: the stops climb, and a pen line is drawn
 * through them as the reader goes down the page. The line is measured from
 * the stops' own markers, so it passes through them at any size.
 */
export function CopJourney({ stops }: { stops: Stop[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; d: string } | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const pts = Array.from(el.querySelectorAll<HTMLElement>("[data-dot]")).map((d) => {
        const r = d.getBoundingClientRect();
        return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top] as const;
      });
      if (pts.length < 2) return;
      const vertical = Math.abs(pts[1][0] - pts[0][0]) < 8;
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1];
        const [x1, y1] = pts[i];
        d += vertical
          ? ` C ${x0 + 28} ${y0 + (y1 - y0) * 0.35}, ${x1 - 28} ${y0 + (y1 - y0) * 0.65}, ${x1} ${y1}`
          : ` C ${x0 + (x1 - x0) * 0.5} ${y0}, ${x0 + (x1 - x0) * 0.5} ${y1}, ${x1} ${y1}`;
      }
      setGeo({ w: box.width, h: box.height, d });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    let raf = 0;
    const set = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height * 0.9)));
      el.style.setProperty("--draw", p.toFixed(4));
      el.querySelectorAll<HTMLElement>("[data-stop]").forEach((s, i, all) => {
        const at = i / Math.max(1, all.length - 1);
        s.dataset.stop = p >= at * 0.92 ? "in" : "armed";
      });
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(set);
    };
    set();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={wrap} className="cj">
      {geo && (
        <svg className="cj-line" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true">
          <path d={geo.d} className="cj-track" />
          <path d={geo.d} pathLength={1} className="cj-ink" />
        </svg>
      )}
      <ol className="cj-stops">
        {stops.map((s, i) => (
          <li key={s.label} data-stop="armed" className="cj-stop" style={{ ["--i" as string]: i }}>
            <p className="cj-label">
              <span data-dot className="cj-dot" aria-hidden="true" />
              {s.label}
            </p>
            {s.body}
          </li>
        ))}
      </ol>
    </div>
  );
}
