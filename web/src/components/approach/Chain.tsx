"use client";

import { useEffect, useRef } from "react";
import type { Img } from "@/content/media";
import { Pic } from "@/components/ui";
import { Uncover } from "@/components/fx/Uncover";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export type Side = { title: string; text: string; extra?: string; photo: Img };
export type Pathway = { n: number; title: string; problem: Side; solution: Side };

/* The chain runs on a wide, tall screen with motion; everywhere else the
   pathways stand one after another, each problem above its solution. */
const LIVE = "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";
const STATIC = "(max-width: 1023.98px), (max-height: 699.98px)";

/* Six states (three problems, three solutions). On the timeline each state
   holds for one unit and each change takes one: 11 units in all. */
const STATES = 6;
const UNITS = STATES * 2 - 1;

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The approach as one value chain. Live, the section holds on a single
 * stage while the scroll walks it through the six states: a rail across the
 * top fills pathway by pathway, the big numeral rolls 01 → 02 → 03, the
 * Problem | Solution switch slides, the words give way and each new
 * photograph wipes over the last (upward for problem → solution, rightward
 * from one pathway to the next). Everything is scrubbed, so the page is
 * always in the state its scroll position says, however fast it moves.
 */
export function Chain({ paths }: { paths: Pathway[] }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(LIVE, () => {
      el.dataset.chain = "live";
      el.style.setProperty("--units", String(UNITS));

      const items = gsap.utils.toArray<HTMLElement>(".ap-path", el);
      const marks = gsap.utils.toArray<HTMLElement>(".ap-mark", el);
      // In-page links land on the stretch of scroll where each pathway holds.
      items.forEach((li, i) => {
        li.removeAttribute("id");
        if (marks[i]) marks[i].id = `pathway-${i + 1}`;
      });

      const texts = items.flatMap((li) => gsap.utils.toArray<HTMLElement>(".ap-text", li));
      const frames = items.flatMap((li) => gsap.utils.toArray<HTMLElement>(".ap-frame", li));
      const heads = items.map((li) => li.querySelector<HTMLElement>(".ap-path-head")!);
      const layer = (f: HTMLElement) => f.querySelector<HTMLElement>("[data-depth]") ?? f;
      const roll = el.querySelector<HTMLElement>(".ap-roll-col");
      const fill = el.querySelector<HTMLElement>(".ap-switch-fill");
      const bars = gsap.utils.toArray<HTMLElement>(".ap-rail-bar", el);

      gsap.set(heads.slice(1), { opacity: 0, y: 16 });
      texts.slice(1).forEach((t) => gsap.set(t.children, { opacity: 0, y: 24 }));
      frames.forEach((f, k) => {
        if (k === 0) return;
        // Odd states are solutions (they rise); even ones open a new pathway (from the left).
        gsap.set(f, { clipPath: k % 2 ? "inset(100% 0% 0% 0%)" : "inset(0% 100% 0% 0%)" });
        gsap.set(layer(f), { scale: 1.14 });
      });
      gsap.set(bars, { scaleX: 0, transformOrigin: "0% 50%" });

      const setState = (progress: number) => {
        const t = progress * UNITS;
        const k = Math.max(0, Math.min(STATES - 1, Math.floor((t - 1.5) / 2) + 1));
        el.dataset.side = k % 2 ? "solution" : "problem";
        el.dataset.path = String(Math.floor(k / 2));
      };
      setState(0);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
          onUpdate: (self) => setState(self.progress),
          onRefresh: (self) => setState(self.progress),
        },
      });

      for (let k = 0; k < STATES - 1; k++) {
        const T = 2 * k + 1;
        const turn = k % 2 === 0; // problem → solution
        tl.to(texts[k], { opacity: 0, y: -24, duration: 0.45, ease: "power1.in" }, T);
        tl.to(texts[k + 1].children, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" }, T + 0.45);
        tl.to(frames[k + 1], { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power2.inOut" }, T);
        tl.to(layer(frames[k + 1]), { scale: 1, duration: 1, ease: "power2.out" }, T);
        tl.to(layer(frames[k]), { scale: 1.06, duration: 1, ease: "power1.in" }, T);
        if (fill) tl.to(fill, { xPercent: turn ? 100 : 0, duration: 1, ease: "power2.inOut" }, T);
        if (!turn) {
          const p = (k + 1) / 2;
          tl.to(heads[p - 1], { opacity: 0, y: -16, duration: 0.45, ease: "power1.in" }, T);
          tl.to(heads[p], { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, T + 0.45);
        }
        if (!turn && roll) tl.to(roll, { yPercent: (-100 / paths.length) * ((k + 1) / 2), duration: 1, ease: "power3.inOut" }, T);
      }
      bars.forEach((b, p) => tl.to(b, { scaleX: 1, duration: 3 }, 4 * p));
      tl.set({}, {}, UNITS);

      ScrollTrigger.refresh();
      return () => {
        items.forEach((li, i) => {
          if (marks[i]) marks[i].removeAttribute("id");
          li.id = `pathway-${i + 1}`;
        });
        delete el.dataset.chain;
        delete el.dataset.side;
        delete el.dataset.path;
        el.style.removeProperty("--units");
      };
    });
    return () => mm.revert();
  }, [paths.length]);

  const side = (kind: "problem" | "solution", s: Side, n: number) => (
    <div className={`ap-side ap-${kind}`}>
      <div className="ap-text">
        <p className="ap-label">{kind === "problem" ? "Problem" : "Solution"}</p>
        <h3 className="ap-side-title display">{s.title}</h3>
        <p className="ap-body">{s.text}</p>
        {s.extra ? <p className="ap-body">{s.extra}</p> : null}
      </div>
      <div className="ap-frame" data-n={n}>
        <Uncover className="ap-photo" depthWhen={STATIC}>
          <Pic img={s.photo} sizes="(min-width: 1472px) 34rem, (min-width: 1024px) 38vw, 100vw" />
        </Uncover>
      </div>
    </div>
  );

  return (
    <section ref={ref} aria-label="The three pathways" className="ap-chain">
      {paths.map((p, i) => (
        <span key={p.n} className="ap-mark" aria-hidden="true" style={{ "--at": 4 * i + 0.5 } as React.CSSProperties} />
      ))}
      <div className="wrap ap-stage">
        <div className="ap-rail" aria-hidden="true">
          {paths.map((p) => (
            <p key={p.n} className="ap-rail-cell">
              <span className="ap-rail-n">{pad(p.n)}</span>
              <span className="ap-rail-t">{p.title}</span>
              <span className="ap-rail-bar" />
            </p>
          ))}
        </div>
        <div className="ap-main">
          <div className="ap-hud" aria-hidden="true">
            <p className="ap-roll">
              <span className="ap-roll-col">
                {paths.map((p) => (
                  <span key={p.n}>{pad(p.n)}</span>
                ))}
              </span>
            </p>
            <p className="ap-switch">
              <span className="ap-switch-fill" />
              <span className="ap-switch-w">Problem</span>
              <span className="ap-switch-w">Solution</span>
            </p>
          </div>
          <ol className="ap-paths">
            {paths.map((p) => (
              <li key={p.n} id={`pathway-${p.n}`} className="ap-path" aria-labelledby={`pathway-${p.n}-title`}>
                <div className="ap-path-head">
                  <span className="ap-path-n" aria-hidden="true">
                    {pad(p.n)}
                  </span>
                  <h2 id={`pathway-${p.n}-title`} className="ap-path-title display">
                    {p.title}
                  </h2>
                </div>
                {side("problem", p.problem, p.n)}
                {side("solution", p.solution, p.n)}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
