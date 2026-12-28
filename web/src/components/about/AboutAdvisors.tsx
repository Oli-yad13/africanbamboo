"use client";

import { useEffect, useRef } from "react";
import { advisors } from "@/content/about";
import { gsap } from "@/lib/gsap";

/**
 * The Board of Advisors. Four people, their initials set large as type in
 * place of portraits; as each comes up the initials are written in from
 * the left, scrubbed to the scroll. Without script or with reduced motion
 * they simply stand.
 */
export function AboutAdvisors() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".about-adv-mark", el).forEach((m) => {
        gsap.fromTo(
          m,
          { clipPath: "inset(-10% 100% -10% 0%)", xPercent: -12 },
          {
            clipPath: "inset(-10% 0% -10% 0%)",
            xPercent: 0,
            ease: "none",
            scrollTrigger: { trigger: m, start: "top 92%", end: "top 58%", scrub: 0.4 },
          },
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} id="advisors" aria-labelledby="advisors-title" className="about-adv">
      <div className="wrap">
        <div className="about-sect-head about-adv-head">
          <p className="about-label" aria-hidden="true">
            03
          </p>
          <div>
            <p className="kicker">{advisors.kicker}</p>
            <h2 id="advisors-title" className="about-sect-title display">
              {advisors.title}
            </h2>
          </div>
          <p className="about-adv-text">{advisors.text}</p>
        </div>

        <ul className="about-adv-list">
          {advisors.people.map((a) => (
            <li key={a.name} className="about-adv-item">
              <span aria-hidden="true" className="about-adv-mark display">
                {a.initials}
              </span>
              <div>
                <h3 className="about-adv-name">{a.name}</h3>
                <p className="about-adv-bio">{a.bio}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
