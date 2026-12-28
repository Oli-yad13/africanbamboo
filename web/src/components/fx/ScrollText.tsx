"use client";

import { useEffect, useRef, type ElementType } from "react";
import { gsap } from "@/lib/gsap";
import "./scroll-text.css";

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = LOWER.toUpperCase();
const DIGIT = "0123456789";

/**
 * For each letter, the stand-ins it may show on the front: same case, and
 * close to its own width in the element's face, so a stand-in fills the
 * letter's room without running into its neighbours.
 */
function standIns(el: HTMLElement, chars: string[]) {
  const ctx = document.createElement("canvas").getContext("2d");
  const cs = getComputedStyle(el);
  if (ctx) {
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
  }
  const width = (c: string) => (ctx ? ctx.measureText(c).width : 1);
  const cache = new Map<string, string[]>();
  return chars.map((c) => {
    const hit = cache.get(c);
    if (hit) return hit;
    const pool = /[a-z]/.test(c) ? LOWER : /[A-Z]/.test(c) ? UPPER : /[0-9]/.test(c) ? DIGIT : "";
    let list = [c];
    if (pool) {
      const w = width(c);
      const ranked = Array.from(pool)
        .filter((g) => g !== c)
        .map((g) => ({ g, d: Math.abs(width(g) - w) }))
        .sort((a, b) => a.d - b.d);
      const close = ranked.filter((r) => r.d <= Math.max(w * 0.14, 1.5)).map((r) => r.g);
      list = close.length >= 3 ? close : ranked.slice(0, 3).map((r) => r.g);
    }
    cache.set(c, list);
    return list;
  });
}

/**
 * A statement or heading that the scroll reads in. Both ways are scrubbed,
 * so the text is always in the state its scroll position says, and it is
 * whole by the time it reaches the upper half of the screen (or the page's
 * end, if it can't get that far).
 *
 * - `read`: each word comes up from a faint tint to full ink as it passes.
 * - `render`: a short front of shifting letters runs across the line,
 *   leaving the real text set behind it; the text ahead waits faintly.
 *   The front is drawn over each letter, so the line never reflows.
 *
 * The sentence is real text for readers and search; the split copy is
 * presentational. Without script or with reduced motion: full ink, still.
 */
export function ScrollText({
  as: Tag = "h2",
  children,
  className = "",
  id,
  mode = "read",
}: {
  as?: ElementType;
  children: string;
  className?: string;
  id?: string;
  mode?: "read" | "render";
}) {
  const ref = useRef<HTMLElement>(null);
  const words = children.split(/\s+/).filter(Boolean);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (mode === "read") {
        gsap.fromTo(
          el.querySelectorAll(".st-w"),
          { opacity: 0.18 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: el, start: "top 85%", end: "clamp(bottom 55%)", scrub: 0.4 },
          },
        );
        return;
      }

      const cs = Array.from(el.querySelectorAll<HTMLElement>(".st-c"));
      const n = cs.length;
      const band = Math.max(4, Math.min(9, Math.round(n * 0.14)));
      // Measured on the first front, once the face has surely loaded.
      let alts: string[][] | null = null;
      const state: string[] = new Array(n).fill("");
      const paint = (p: number) => {
        const head = p * (n + band);
        for (let i = 0; i < n; i++) {
          const s = i < head - band ? "" : i < head ? "g" : "a";
          if (s === "g") {
            alts ??= standIns(el, cs.map((c) => c.textContent ?? ""));
            cs[i].dataset.g = alts[i][Math.floor(Math.random() * alts[i].length)];
          }
          if (s !== state[i]) {
            state[i] = s;
            if (s) cs[i].dataset.s = s;
            else delete cs[i].dataset.s;
          }
        }
      };
      const run = { p: 0 };
      paint(0);
      gsap.to(run, {
        p: 1,
        ease: "none",
        onUpdate: () => paint(run.p),
        scrollTrigger: { trigger: el, start: "top 90%", end: "clamp(bottom 55%)", scrub: 0.5 },
      });
      return () => {
        cs.forEach((c) => {
          delete c.dataset.s;
          delete c.dataset.g;
        });
      };
    });
    return () => mm.revert();
  }, [mode, children]);

  return (
    <Tag ref={ref} id={id} className={className}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            {mode === "read" ? (
              <span className="st-w">{w}</span>
            ) : (
              Array.from(w).map((c, j) => (
                <span key={j} className="st-c">
                  {c}
                </span>
              ))
            )}
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}
