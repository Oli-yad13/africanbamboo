"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * The culm stem beside a sequence: a quiet rule, and with motion a sky
 * line that grows down it as the reader moves through the steps (scrubbed
 * to the scroll of the stem's parent). Without script or with reduced
 * motion only the quiet rule shows. Place it in a positioned parent.
 */
export function Stem({ className = "" }: { className?: string }) {
  const fill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = fill.current;
    const parent = el?.parentElement?.parentElement;
    if (!el || !parent) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      el.style.display = "block";
      gsap.fromTo(
        el,
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: parent, start: "top 70%", end: "bottom 70%", scrub: 0.4 } },
      );
      return () => {
        el.style.display = "";
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <span aria-hidden="true" className={`absolute w-[1.5px] bg-rule ${className}`}>
      <span ref={fill} className="absolute inset-0 hidden origin-top bg-sky-deep" />
    </span>
  );
}
