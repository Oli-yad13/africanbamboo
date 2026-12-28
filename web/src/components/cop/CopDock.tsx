"use client";

import { useEffect, useState } from "react";
import { useCountdown } from "./CopHero";

const two = (n: number | null) => (n == null ? "--" : String(n).padStart(2, "0"));

/**
 * The countdown, kept in the bottom corner once the hero has been read, so
 * the opening is in sight all the way down the COP32 page. It leads to the
 * pledge, and steps aside while the pledge itself is on screen.
 */
export function CopDock() {
  const { d, h, m } = useCountdown();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const hero = document.querySelector(".ch");
    const pledge = document.getElementById("pledge-band");
    if (!hero) return;
    let pastHero = false;
    let atPledge = false;
    const sync = () => setShown(pastHero && !atPledge);
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.target === hero) pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
          else atPledge = e.isIntersecting;
        }
        sync();
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    io.observe(hero);
    if (pledge) io.observe(pledge);
    return () => io.disconnect();
  }, []);

  return (
    <a href="#pledge-band" className="cd-dock" data-shown={shown ? "" : undefined} aria-hidden={!shown} tabIndex={shown ? 0 : -1}>
      <span className="cd-dock-label">Until COP32 opens</span>
      <span className="cd-dock-time" aria-label={`${d ?? ""} days, ${h ?? ""} hours, ${m ?? ""} minutes`}>
        <span>
          {d ?? "---"}
          <small>d</small>
        </span>
        <span>
          {two(h)}
          <small>h</small>
        </span>
        <span>
          {two(m)}
          <small>m</small>
        </span>
      </span>
      <span className="cd-dock-go">Make a pledge</span>
    </a>
  );
}
