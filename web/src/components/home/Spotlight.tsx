"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { projects, type Project } from "@/content/site";
import { Btn, Pic, ToConfirm } from "@/components/ui";
import { gsap } from "@/lib/gsap";
import "./spotlight.css";

const total = String(projects.length).padStart(2, "0");

/* Wide screens: the deck pins and each sheet is pulled in from the right
   (scrubbed by the reader's own scroll, so it runs with reduced motion too).
   Narrower screens stack the sheets with CSS sticky instead. */
const DECK = "(min-width: 768px) and (min-height: 480px)";

function Sheet({ p, i }: { p: Project; i: number }) {
  const figures = p.figures.filter((f) => f.value);
  return (
    <article aria-labelledby={`spot-${p.n}`} className="spot-sheet" style={{ zIndex: i + 1 }}>
      <div className="spot-photo">
        <Pic img={p.photo} sizes="100vw" />
      </div>
      <div aria-hidden="true" className="spot-veil" />
      <div aria-hidden="true" className="spot-dim" />

      <div className="spot-body">
        <div className="spot-top">
          <p className="spot-label">
            Project spotlight · <span className="tabular-nums">{p.n} / {total}</span>
          </p>
          <Link href="/our-approach#projects" className="spot-all">
            All our projects
          </Link>
        </div>

        <div className="spot-copy">
          <p className="spot-place">
            {p.location ?? <ToConfirm />}
            {p.locationNote ? <ToConfirm>{p.locationNote}</ToConfirm> : null}
          </p>
          <h3 id={`spot-${p.n}`} className="spot-title">
            {p.title}
          </h3>
          <p className="spot-text">{p.text}</p>
          <div className="spot-foot">
            <Btn href={`/solutions/${Number(p.n)}`} variant="sky">
              See Solution {p.n}
            </Btn>
            {figures.length ? (
              <dl className="spot-figs">
                {figures.map((f) => (
                  <div key={f.label}>
                    <dt className="sr-only">{f.label}</dt>
                    <dd>
                      <span className="spot-fig-v">
                        {f.value}
                        {f.unit ? ` ${f.unit}` : ""}
                      </span>
                      <span aria-hidden="true" className="spot-fig-l">
                        {f.label}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <dl className="spot-fields">
                {p.fields.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * Project spotlight: one full-height sheet per project. On wide screens the
 * deck pins and each next sheet is pulled in from the right over the one
 * before, which dims under it; a hairline at the foot counts the way.
 * On phones each sheet sticks under the header and the next slides up over it.
 */
export function Spotlight() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(DECK, () => {
      const deck = el.querySelector<HTMLElement>(".spot-deck");
      const sheets = gsap.utils.toArray<HTMLElement>(".spot-sheet", el);
      const dims = gsap.utils.toArray<HTMLElement>(".spot-dim", el);
      const bar = el.querySelector<HTMLElement>(".spot-bar-fill");
      if (!deck || sheets.length < 2) return;
      el.dataset.deck = "on";

      gsap.set(sheets.slice(1), { xPercent: 100 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: deck,
          start: "top top",
          end: () => `+=${window.innerHeight * (sheets.length - 1) * 1.1}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      sheets.slice(1).forEach((s, k) => {
        const at = k * 1.25 + 0.2;
        tl.to(s, { xPercent: 0, duration: 1 }, at);
        tl.to(sheets[k].querySelector(".spot-photo"), { xPercent: -12, duration: 1 }, at);
        tl.to(dims[k], { opacity: 1, duration: 1 }, at);
      });
      tl.to({}, { duration: 0.2 });
      if (bar) tl.fromTo(bar, { scaleX: 1 / sheets.length }, { scaleX: 1, duration: tl.duration(), ease: "none" }, 0);

      return () => {
        delete el.dataset.deck;
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="projects" data-header-dark aria-labelledby="spot-heading" className="spot on-night">
      <h2 id="spot-heading" className="sr-only">
        Our projects
      </h2>
      <div className="spot-deck">
        <div className="spot-stack">
          {projects.map((p, i) => (
            <Sheet key={p.n} p={p} i={i} />
          ))}
          <div aria-hidden="true" className="spot-bar">
            <span className="spot-bar-fill" />
          </div>
        </div>
      </div>
    </section>
  );
}
