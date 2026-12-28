"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { journey } from "@/content/about";
import { Kicker, Pic, ToConfirm } from "@/components/ui";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/* The held viewer runs on wide screens with motion; elsewhere each name
   carries its own small photograph. (The CSS uses the same query.) */
const LIVE = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The team that shaped African Bamboo, as an index. The names lead, set as
 * type down a ruled list. Live, one modest photograph is held beside the
 * list: it belongs to the name passing the middle of the window, or the one
 * under the pointer, and each new face wipes down over the last. The scroll
 * alone walks it through everyone, so nothing depends on hovering. On
 * phones and with reduced motion each name keeps its own small photo.
 */
export function AboutJourney() {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const people = journey.people;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(LIVE, () => {
      const list = el.querySelector<HTMLElement>(".about-jr-list");
      const rows = gsap.utils.toArray<HTMLElement>(".about-jr-row", el);
      if (!list) return;
      // The face belongs to the last row whose top has passed the line a
      // little below the middle of the window. Worked out from positions on
      // every update, so a jump straight past some rows still lands right.
      const pick = () => {
        const line = window.innerHeight * 0.58;
        let k = 0;
        rows.forEach((r, i) => {
          if (r.getBoundingClientRect().top < line) k = i;
        });
        setOn(k);
      };
      const st = ScrollTrigger.create({
        trigger: list,
        start: "top bottom",
        end: "bottom top",
        onUpdate: pick,
        onRefresh: pick,
      });
      return () => st.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} id="team" aria-labelledby="team-title" data-header-dark className="about-jr on-night">
      <div className="wrap about-jr-wrap">
        <header className="about-jr-head">
          <Kicker>{journey.kicker}</Kicker>
          <h2 id="team-title" className="about-jr-title display">
            {journey.title}
          </h2>
        </header>

        <div className="about-jr-body">
          <div className="about-jr-viewer">
            <div className="about-jr-frames photo">
              {people.map((p, i) => (
                <div key={p.name} className="about-jr-frame" data-on={i === on ? "" : undefined}>
                  <Pic img={p.photo} sizes="(min-width: 1472px) 34rem, 38vw" />
                </div>
              ))}
            </div>
            <p className="about-jr-at" aria-hidden="true">
              <span>{pad(on + 1)}</span>
              <span className="about-jr-at-of">/ {pad(people.length)}</span>
            </p>
          </div>

          <ol className="about-jr-list" aria-label="People who have been part of the journey">
            {people.map((p, i) => (
              <li
                key={p.name}
                className="about-jr-row"
                data-on={i === on ? "" : undefined}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse" && window.matchMedia(LIVE).matches) setOn(i);
                }}
                style={{ "--i": i } as CSSProperties}
              >
                <span className="about-jr-n" aria-hidden="true">
                  {pad(i + 1)}
                </span>
                <span className="about-jr-thumb photo">
                  <Pic img={p.photo} sizes="7rem" />
                </span>
                <span className="about-jr-who">
                  <span className="about-jr-name display">
                    {p.name}
                    {p.surnameToConfirm ? (
                      <>
                        {" "}
                        <ToConfirm />
                      </>
                    ) : null}
                  </span>
                  <span className="about-jr-note">{p.note ?? <ToConfirm />}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
