"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Img } from "@/content/media";
import { Kicker } from "@/components/ui";

/** COP32 opens on 8 November 2027 in Addis Ababa (East Africa Time). */
const OPENS = Date.parse("2027-11-08T00:00:00+03:00");

function Countdown() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, OPENS - Date.now()));
    tick();
    const t = window.setInterval(tick, 30_000);
    return () => window.clearInterval(t);
  }, []);
  const d = left == null ? null : Math.floor(left / 864e5);
  const h = left == null ? null : Math.floor((left % 864e5) / 36e5);
  const m = left == null ? null : Math.floor((left % 36e5) / 6e4);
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
 * The COP32 hero: the headline parts around the pavilion as a small card,
 * and as the page scrolls the card opens to the whole screen, the two lines
 * of the headline drawing apart, until the intro and the countdown to the
 * opening settle over the photograph. On phones it stacks.
 */
export function CopHero({ kicker, title, intro, img }: { kicker: string; title: string; intro: string; img: Img }) {
  const ref = useRef<HTMLElement>(null);
  const words = title.split(" ");
  const cut = Math.ceil(words.length / 2);
  const a = words.slice(0, cut).join(" ");
  const b = words.slice(cut).join(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const set = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const run = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / run));
      el.style.setProperty("--p", p.toFixed(4));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(set);
    };
    set();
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
        <div className="ch-photo">
          <div className="ch-photo-in intro-settle">
            <Image src={img.src} alt={img.alt} fill preload fetchPriority="high" sizes="100vw" className="object-cover object-[50%_45%]" />
          </div>
          <div className="ch-veil" aria-hidden="true" />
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
