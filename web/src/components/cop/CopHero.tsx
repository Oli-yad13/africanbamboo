"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { pavilionStrokes } from "./pavilionArt";
import { Kicker } from "@/components/ui";

/** COP32 opens on 8 November 2027 in Addis Ababa (East Africa Time). */
const OPENS = Date.parse("2027-11-08T00:00:00+03:00");

/** Days, hours and minutes to the opening; null until mounted (no server guess). */
export function useCountdown() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, OPENS - Date.now()));
    tick();
    const t = window.setInterval(tick, 30_000);
    return () => window.clearInterval(t);
  }, []);
  return {
    d: left == null ? null : Math.floor(left / 864e5),
    h: left == null ? null : Math.floor((left % 864e5) / 36e5),
    m: left == null ? null : Math.floor((left % 36e5) / 6e4),
  };
}

function Countdown() {
  const { d, h, m } = useCountdown();
  const cell = (v: number | null, label: string) => (
    <div>
      <dd className="ch-cd-v">{v == null ? "\u00a0" : String(v).padStart(2, "0")}</dd>
      <dt className="ch-cd-l">{label}</dt>
    </div>
  );
  return (
    <div className="ch-cd">
      <p className="ch-cd-title">Until COP32 opens</p>
      <dl className="ch-cd-row" aria-live="off">
        {cell(d, "days")}
        {cell(h, "hours")}
        {cell(m, "minutes")}
      </dl>
    </div>
  );
}

/**
 * The COP32 hero: "Help us build" taken literally. Between the two lines of
 * the headline the pavilion is drawn in pen as the page scrolls: the ground,
 * the bamboo columns rising, then the cloud of slats laid row on row. When
 * it stands, the headline steps aside for the intro and the countdown to
 * the opening. On phones it stacks and builds by itself.
 */
export function CopHero({ kicker, title, intro, alt }: { kicker: string; title: string; intro: string; alt: string }) {
  const strokes = useMemo(() => pavilionStrokes(), []);
  const ref = useRef<HTMLElement>(null);
  const words = title.split(" ");
  const cut = Math.ceil(words.length / 2);
  const a = words.slice(0, cut).join(" ");
  const b = words.slice(cut).join(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const held = window.matchMedia("(min-width: 1024px) and (min-height: 560px)");
    let raf = 0;
    let t0 = 0;
    const set = () => {
      raf = 0;
      if (held.matches) {
        const r = el.getBoundingClientRect();
        const run = Math.max(1, el.offsetHeight - window.innerHeight);
        el.style.setProperty("--p", Math.min(1, Math.max(0, -r.top / run)).toFixed(4));
      }
    };
    /* Phones: the pavilion builds by itself over a few seconds. */
    const grow = (now: number) => {
      if (held.matches) return;
      if (!t0) t0 = now;
      const k = Math.min(1, (now - t0) / 4200);
      el.style.setProperty("--p", (0.7 * (1 - (1 - k) ** 2)).toFixed(4));
      if (k < 1) requestAnimationFrame(grow);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(set);
    };
    set();
    if (!held.matches) window.setTimeout(() => requestAnimationFrame(grow), 500);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={ref} data-header-dark aria-labelledby="cop-title" className="ch on-night">
      <div className="ch-pin">
        <div className="ch-art">
          <div className="ch-glow" aria-hidden="true" />
          <svg viewBox="0 0 1000 560" role="img" aria-label={alt}>
            {strokes.map((k, i) => (
              <path
                key={i}
                d={k.d}
                pathLength={1}
                data-tone={k.tone}
                style={{ "--t": k.t, "--w": k.w } as CSSProperties}
              />
            ))}
          </svg>
        </div>
        <div className="ch-top wrap">
          <Kicker className="intro-fade [--d:0.1s]">{kicker}</Kicker>
        </div>
        <h1 id="cop-title" className="ch-title display">
          <span className="ch-a intro-fade [--d:0.25s]">{a}</span> <span className="ch-b intro-fade [--d:0.45s]">{b}</span>
        </h1>
        <div className="ch-foot wrap">
          <p className="t-lede ch-intro">{intro}</p>
          <Countdown />
        </div>
      </div>
    </section>
  );
}
