"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A hand-drawn loop around a link or a word, drawn by one pen stroke when
 * it comes into view and drawn again under the pointer.
 */
export function Circled({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.dataset.ring = "armed";
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.ring = "in";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref} className={`ib-circled ${className}`}>
      {children}
      <svg aria-hidden="true" viewBox="0 0 200 60" preserveAspectRatio="none" className="ib-loop">
        <path
          pathLength={1}
          d="M118 6 C 60 2, 8 12, 6 31 C 4 50, 62 57, 112 55 C 160 53, 196 44, 194 27 C 192 11, 150 3, 96 5 C 70 6, 52 9, 40 13"
        />
      </svg>
    </span>
  );
}
