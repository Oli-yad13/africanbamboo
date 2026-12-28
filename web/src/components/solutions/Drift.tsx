"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * A frame that travels up a little faster than the page on wide screens,
 * so frames side by side part as the page scrolls. Scrubbed, so it is
 * always where the scroll says. Still on small screens, without script
 * and with reduced motion.
 */
export function Drift({
  children,
  className = "",
  by = 60,
}: {
  children: React.ReactNode;
  className?: string;
  /** How far it rises (px) while crossing the screen. */
  by?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !by) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el,
        { y: 0 },
        { y: -by, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
      );
    });
    return () => mm.revert();
  }, [by]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
