"use client";

import { useEffect, useRef } from "react";
import { leadership } from "@/content/about";
import { Pic, ToConfirm } from "@/components/ui";
import { gsap } from "@/lib/gsap";
import { Monogram } from "./Monogram";

/**
 * Leadership, led by the words. Each person is a ruled row: the name set
 * large, the role under it, the bio beside; the portrait is small and kept
 * to its own column. As a row comes up the rule draws across and the
 * portrait opens upward inside its frame, scrubbed to the scroll. Without
 * script or with reduced motion: drawn and open.
 */
export function AboutLeadership() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".about-lead-row", el).forEach((row) => {
        const rule = row.querySelector<HTMLElement>(".about-lead-rule");
        const face = row.querySelector<HTMLElement>(".about-lead-face");
        const img = face?.querySelector<HTMLElement>("img");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: row, start: "top 92%", end: "top 52%", scrub: 0.4 },
        });
        if (rule) tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
        if (face) tl.fromTo(face, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8 }, 0.2);
        if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 0.8 }, 0.2);
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} id="leadership" aria-labelledby="leadership-title" className="about-lead">
      <div className="wrap">
        <div className="about-sect-head">
          <p className="about-label" aria-hidden="true">
            01
          </p>
          <h2 id="leadership-title" className="about-sect-title display">
            {leadership.title}
          </h2>
        </div>

        <ol className="about-lead-list">
          {leadership.people.map((p) => (
            <li key={p.name} className="about-lead-row">
              <span className="about-lead-rule" aria-hidden="true" />
              <div className="about-lead-face-col">
                {p.photo ? (
                  <div className="about-lead-face photo">
                    <Pic img={p.photo} sizes="9rem" />
                  </div>
                ) : (
                  <>
                    <div className="about-lead-face photo">
                      <Monogram name={p.name} className="about-lead-mono" />
                    </div>
                    <span className="about-lead-photo-note">
                      Photo <ToConfirm />
                    </span>
                  </>
                )}
              </div>
              <div className="about-lead-who">
                <h3 className="about-lead-name display">{p.name}</h3>
                <p className="about-lead-role">{p.role}</p>
              </div>
              <p className="about-lead-bio">{p.bio}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
