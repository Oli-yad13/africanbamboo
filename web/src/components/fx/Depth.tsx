"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * A photograph's depth inside its frame: the picture travels a little
 * slower than the page (scrubbed to scroll), so the frame seems to be a
 * window onto something further off. The layer overhangs its frame by
 * `amount` percent top and bottom; the frame must clip (`.photo` does).
 *
 * `when` narrows where it runs (a media query, commas allowed). Without
 * script or with reduced motion the layer just sits centred, still.
 */
export function Depth({
  children,
  amount = 8,
  when,
  className = "",
}: {
  children: React.ReactNode;
  amount?: number;
  when?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const frame = el?.parentElement;
    if (!el || !frame || amount <= 0) return;
    // How far the layer may move, as a share of its own (taller) height.
    const travel = (amount / (100 + 2 * amount)) * 100 * 0.92;
    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", where: when ?? "all" }, (ctx) => {
      const { motion, where } = ctx.conditions ?? {};
      if (!motion || !where) return;
      gsap.fromTo(
        el,
        { yPercent: -travel },
        {
          yPercent: travel,
          ease: "none",
          scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
    return () => mm.revert();
  }, [amount, when]);

  return (
    <div ref={ref} data-depth className={`depth ${className}`} style={{ "--depth": amount } as React.CSSProperties}>
      {children}
    </div>
  );
}
