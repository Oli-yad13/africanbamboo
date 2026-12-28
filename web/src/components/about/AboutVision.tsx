"use client";

import { useEffect, useRef } from "react";
import { vision } from "@/content/about";
import { people } from "@/content/media";
import { Pic } from "@/components/ui";
import { gsap } from "@/lib/gsap";

/**
 * Our vision. The founders' sentence is read in by the scroll: each word
 * comes up from a faint grey as it passes, so the reader's eye and the
 * page keep pace. Under it, the landscape the sentence describes opens
 * from a small window to the full width of the page. Both are scrubbed, so
 * the section is always in the state its scroll position says. Without
 * script or with reduced motion: the words in full ink, the window open.
 */
export function AboutVision() {
  const ref = useRef<HTMLElement>(null);
  const words = vision.quote.split(/\s+/);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const quote = el.querySelector<HTMLElement>(".about-read");
      const ws = gsap.utils.toArray<HTMLElement>(".about-read-w", el);
      const win = el.querySelector<HTMLElement>(".about-land");
      const img = win?.querySelector<HTMLElement>("img");

      if (quote && ws.length) {
        gsap.fromTo(
          ws,
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: { trigger: quote, start: "top 82%", end: "bottom 48%", scrub: 0.4 },
          },
        );
      }

      if (win) {
        const r = parseFloat(getComputedStyle(win).borderTopLeftRadius) || 0;
        const narrow = window.innerWidth < 768;
        gsap.fromTo(
          win,
          { clipPath: `inset(${narrow ? "10% 14%" : "16% 30%"} round ${r}px)` },
          {
            clipPath: `inset(0% 0% round ${r}px)`,
            ease: "none",
            scrollTrigger: { trigger: win, start: "top 92%", end: "center 55%", scrub: 0.4 },
          },
        );
        const notes = gsap.utils.toArray<HTMLElement>(".about-land-note", win);
        if (notes.length) {
          gsap.fromTo(
            notes,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              ease: "none",
              stagger: 0.18,
              scrollTrigger: { trigger: win, start: "top 60%", end: "center 62%", scrub: 0.4 },
            },
          );
        }
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.22 },
            { scale: 1, ease: "none", scrollTrigger: { trigger: win, start: "top bottom", end: "bottom top", scrub: true } },
          );
        }
      }
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} id="vision" aria-labelledby="vision-title" className="about-vision">
      <div className="wrap">
        <figure className="about-vision-fig">
          <h2 id="vision-title" className="about-label">
            {vision.kicker}
          </h2>
          <blockquote>
            <p className="about-read display">
              <span aria-hidden="true" className="about-read-mark">
                “
              </span>
              {words.map((w, i) => (
                <span key={i}>
                  <span className="about-read-w">{w}</span>
                  {i < words.length - 1 ? " " : null}
                </span>
              ))}
              <span aria-hidden="true" className="about-read-w about-read-close">
                ”
              </span>
            </p>
          </blockquote>
          <figcaption className="about-vision-by">
            <span className="about-vision-face photo">
              <Pic img={people.founders} sizes="5rem" alt={people.founders.alt} />
            </span>
            <span>{vision.attribution}</span>
          </figcaption>
        </figure>
      </div>

      <div className="wrap about-land-wrap">
        <div className="about-land photo">
          <Pic img={vision.photo} sizes="(min-width: 1472px) 88rem, 100vw" />
          <div aria-hidden="true" className="about-land-veil" />
          {/* The quote's own three parts, restated over the land (the quote above is what's read aloud). */}
          <ol aria-hidden="true" className="about-land-notes">
            {vision.parts.map((part, i) => (
              <li key={part} className="about-land-note">
                <span className="about-land-n">0{i + 1}</span>
                <span className="about-land-t">{part.charAt(0).toUpperCase() + part.slice(1)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
