"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { evolution } from "@/content/about";
import { photos, type Img } from "@/content/media";
import { Pic } from "@/components/ui";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/* The track runs sideways on a wide, tall screen with motion; everywhere
   else the chapters stand one under the other. */
const LIVE = "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

const pad = (n: number) => String(n).padStart(2, "0");

function Frame({ img, className, sizes }: { img: Img; className: string; sizes: string }) {
  return (
    <div className={`about-evo-photo photo ${className}`}>
      <div className="about-evo-layer">
        <Pic img={img} sizes={sizes} />
      </div>
    </div>
  );
}

/**
 * Our evolution, told as one sideways journey. Live, the section holds
 * still while the scroll carries a track of five chapters across it: the
 * operator they started as, the turn ("you cannot outperform your
 * ecosystem") rising word by word, the ecosystem they built, and the close.
 * The photographs drift against the track; a hairline and a counter keep
 * the place. Everything is scrubbed, so a fast fling can never strand a
 * chapter half shown.
 */
export function AboutEvolution() {
  const ref = useRef<HTMLElement>(null);
  const turn = evolution.turn.split(/\s+/);
  const CHAPTERS = 5;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(LIVE, () => {
      const track = el.querySelector<HTMLElement>(".about-evo-track");
      const fill = el.querySelector<HTMLElement>(".about-evo-fill");
      const count = el.querySelector<HTMLElement>(".about-evo-now");
      if (!track) return;
      el.dataset.evo = "live";

      const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      const size = () => el.style.setProperty("--evo-run", `${distance()}px`);
      size();

      const panels = gsap.utils.toArray<HTMLElement>(".about-evo-panel", el);
      const slide = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          invalidateOnRefresh: true,
          onRefreshInit: size,
          onUpdate: (self) => {
            if (fill) fill.style.transform = `scaleX(${self.progress})`;
            if (count) {
              // The chapter whose left edge the scroll has carried past 60% of the window.
              const at = self.progress * distance() + window.innerWidth * 0.6;
              let k = 0;
              panels.forEach((p, i) => {
                if (p.offsetLeft < at) k = i;
              });
              if (self.progress > 0.97) k = panels.length - 1;
              count.textContent = pad(k + 1);
            }
          },
        },
      });

      // The photographs move a little against the track.
      gsap.utils.toArray<HTMLElement>(".about-evo-layer", el).forEach((layer) => {
        gsap.fromTo(
          layer,
          { xPercent: -7 },
          {
            xPercent: 7,
            ease: "none",
            scrollTrigger: {
              trigger: layer.parentElement,
              containerAnimation: slide,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          },
        );
      });

      // The turn rises word by word as it comes in.
      const words = gsap.utils.toArray<HTMLElement>(".about-evo-turn-w", el);
      const turnPanel = el.querySelector<HTMLElement>(".about-evo-turn");
      if (words.length && turnPanel) {
        gsap.fromTo(
          words,
          { yPercent: 110 },
          {
            yPercent: 0,
            ease: "power2.out",
            stagger: 0.12,
            scrollTrigger: {
              trigger: turnPanel,
              containerAnimation: slide,
              start: "left 85%",
              end: "left 30%",
              scrub: 0.4,
            },
          },
        );
      }

      const onResize = () => size();
      window.addEventListener("resize", onResize);
      ScrollTrigger.refresh();
      return () => {
        window.removeEventListener("resize", onResize);
        delete el.dataset.evo;
        el.style.removeProperty("--evo-run");
        if (fill) fill.style.removeProperty("transform");
        if (count) count.textContent = pad(1);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} id="evolution" aria-labelledby="evolution-title" className="about-evo">
      <div className="about-evo-stage">
        <div className="wrap about-evo-head">
          <h2 id="evolution-title" className="about-label">
            {evolution.kicker}
          </h2>
          <div className="about-evo-rail" aria-hidden="true">
            <span className="about-evo-now">{pad(1)}</span>
            <span className="about-evo-line">
              <span className="about-evo-fill" />
            </span>
            <span>{pad(CHAPTERS)}</span>
          </div>
        </div>

        <div className="about-evo-track">
          <article className="about-evo-panel about-evo-open" style={{ "--n": 1 } as CSSProperties}>
            <p className="about-evo-n" aria-hidden="true">
              01
            </p>
            <p className="about-evo-opening display">{evolution.opening}</p>
            <Frame img={photos.factory} className="about-evo-factory" sizes="(min-width: 1024px) 30vw, 100vw" />
          </article>

          <article className="about-evo-panel about-evo-turn">
            <p className="about-evo-n" aria-hidden="true">
              02
            </p>
            <p className="about-evo-turn-text display">
              <span className="sr-only">{evolution.turn}</span>
              <span aria-hidden="true">
                {turn.map((w, i) => (
                  <span key={i}>
                    <span className="about-evo-mask">
                      <span className="about-evo-turn-w">{w}</span>
                    </span>
                    {i < turn.length - 1 ? " " : null}
                  </span>
                ))}
              </span>
            </p>
          </article>

          <article className="about-evo-panel about-evo-built">
            <p className="about-evo-n" aria-hidden="true">
              03
            </p>
            <Frame img={photos.boardsHands} className="about-evo-hands" sizes="(min-width: 1024px) 34vw, 100vw" />
            <p className="about-evo-lede">{evolution.body[0]}</p>
          </article>

          <article className="about-evo-panel about-evo-coop">
            <p className="about-evo-n" aria-hidden="true">
              04
            </p>
            <p className="about-evo-body">{evolution.body[1]}</p>
            <Frame img={photos.sidamaFarmers} className="about-evo-farmers" sizes="(min-width: 1024px) 34vw, 100vw" />
            <Frame img={photos.kilnGroup} className="about-evo-kiln" sizes="(min-width: 1024px) 20vw, 60vw" />
          </article>

          <article className="about-evo-panel about-evo-close">
            <p className="about-evo-n" aria-hidden="true">
              05
            </p>
            <p className="about-evo-close-text display">{evolution.close}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
