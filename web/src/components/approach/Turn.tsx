"use client";

import { useEffect, useRef } from "react";
import type { Img, Plate } from "@/content/media";
import { Pic } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { Sketch } from "@/components/fx/Sketch";
import { Rise } from "@/components/fx/Rise";
import { Uncover } from "@/components/fx/Uncover";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import "./turn.css";

type Side = { title: string; text: string; extra?: string; photo: Img };

/* The chapter turns live on a wide, tall screen with motion; elsewhere the
   two sides stack, and their photographs drift with the page instead. */
const LIVE = "(min-width: 1024px) and (min-height: 640px)";
const STACKED = "(max-width: 1023.98px), (max-height: 639.98px)";

/**
 * One chapter of the approach: a problem, then the solution that answers
 * it. On wide screens with motion the chapter holds still while the
 * solution rises over the problem (its photograph uncovering from below,
 * the problem's words giving way). Everywhere else the two simply follow
 * one another, each with its photograph. The chapter's pen sketch belongs
 * to the solution: it sits under the solution's words, and while live it
 * draws itself in as the solution arrives.
 */
export function Turn({
  n,
  title,
  problem,
  solution,
  sketch,
}: {
  n: number;
  title: string;
  problem: Side;
  solution: Side;
  sketch: Plate;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(`${LIVE} and (prefers-reduced-motion: no-preference)`, () => {
      el.dataset.turn = "live";
      el.dataset.side = "problem";
      const apply = (progress: number) => {
        // Hold on the problem, turn through the middle, hold on the solution.
        const raw = Math.max(0, Math.min(1, (progress - 0.22) / 0.52));
        const t = raw * raw * (3 - 2 * raw);
        el.style.setProperty("--t", t.toFixed(4));
        el.dataset.side = t > 0.5 ? "solution" : "problem";
      };
      apply(0);
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => apply(self.progress),
      });
      ScrollTrigger.refresh();
      return () => {
        st.kill();
        delete el.dataset.turn;
        delete el.dataset.side;
        el.style.removeProperty("--t");
      };
    });
    return () => mm.revert();
  }, []);

  const block = (kind: "problem" | "solution", side: Side) => (
    <div className={`turn-side turn-${kind}`}>
      <div className="turn-text">
        <Rise>
          <p className="turn-label">{kind === "problem" ? "Problem" : "Solution"}</p>
          <h3 className="display mt-3 text-[clamp(1.7rem,2.6vw,2.5rem)] leading-[1.08] tracking-[-0.03em]">{side.title}</h3>
          <p className="prose-line mt-5 text-mute">{side.text}</p>
          {side.extra ? <p className="prose-line mt-4 text-mute">{side.extra}</p> : null}
        </Rise>
        {kind === "solution" ? <Sketch plate={sketch} className="turn-sketch" /> : null}
      </div>
      <div className="turn-media">
        <Uncover className="turn-frame" depthWhen={STACKED}>
          <Pic img={side.photo} sizes="(min-width: 1472px) 52rem, (min-width: 1024px) 56vw, 100vw" />
        </Uncover>
      </div>
    </div>
  );

  return (
    <article ref={ref} id={`step-${n}`} aria-labelledby={`step-${n}-title`} className="turn-chapter">
      <div className="wrap turn-stage">
        <div className="turn-head">
          <span className="node shrink-0 self-center text-sky-deep" aria-hidden="true" />
          <Reveal id={`step-${n}-title`} className="display t-h2">
            {`${n}. ${title}`}
          </Reveal>
        </div>
        <div className="turn-sides">
            <p className="turn-dial" aria-hidden="true">
              <span className="turn-dial-word">Problem</span>
              <span className="turn-dial-culm">
                <span className="turn-dial-ring" />
              </span>
              <span className="turn-dial-word">Solution</span>
            </p>
          {block("problem", problem)}
          {block("solution", solution)}
        </div>
      </div>
    </article>
  );
}
