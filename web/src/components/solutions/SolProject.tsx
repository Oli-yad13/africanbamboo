"use client";

import { useEffect, useRef } from "react";
import type { Img } from "@/content/media";
import type { Project } from "@/content/site";
import { Kicker, Pic } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { Rise } from "@/components/fx/Rise";
import { Slats } from "@/components/fx/Slats";
import { ScrollText } from "@/components/fx/ScrollText";
import { gsap } from "@/lib/gsap";
import { ProjectFields, ProjectFigures, ProjectPartners, ProjectPlace } from "./ProjectFacts";

/**
 * "Where this solution is at work.", on navy. The project's photograph
 * opens like an aperture as it rises: a window inside the frame widens to
 * the whole frame while the picture settles, scrubbed to the scroll so it
 * is always as open as the scroll says (whole once it is in the middle of
 * the screen). The project's text reads in word by word beneath it.
 */
export function SolProject({ project, aside }: { project: Project; aside?: Img }) {
  const apRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = apRef.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 24;
      const img = el.querySelector("img");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 92%", end: "center 55%", scrub: 0.5 },
      });
      tl.fromTo(
        el,
        { clipPath: `inset(9% 14% 9% 14% round ${r * 1.6}px)` },
        { clipPath: `inset(0% 0% 0% 0% round ${r}px)`, ease: "none" },
        0,
      );
      if (img) tl.fromTo(img, { scale: 1.18 }, { scale: 1, ease: "none" }, 0);
    });
    return () => mm.revert();
  }, []);

  return (
    <section data-header-dark aria-labelledby="project-title" className="on-night band sol-project">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <Kicker>Our project</Kicker>
            <Reveal id="project-title" className="display sol-h2 mt-5 max-w-[16ch]">
              Where this solution is at work.
            </Reveal>
          </div>
          <ProjectPlace project={project} />
        </div>

        <div ref={apRef} className="photo relative mt-(--lead) aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2.35/1]">
          <Pic img={project.photo} sizes="(min-width: 1472px) 88rem, 100vw" />
        </div>

        <div className="mt-[clamp(2.75rem,5.5vw,5rem)] grid gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="t-small text-night-mute">Project {project.n}</p>
            <h3 className="display mt-3 text-[clamp(1.8rem,2.6vw,2.6rem)] leading-[1.06] tracking-[-0.035em]">{project.title}</h3>
            {aside ? (
              <Slats className="mt-10 hidden aspect-[4/3] lg:block" axis="y" depth={0} count={8}>
                <Pic img={aside} sizes="(min-width: 1472px) 28rem, 30vw" />
              </Slats>
            ) : null}
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <ScrollText as="p" mode="read" className="sol-read">
              {project.text}
            </ScrollText>
            <ProjectFields project={project} className="mt-10" />
            {aside ? (
              <Slats className="mt-10 aspect-[4/3] lg:hidden" axis="y" depth={0} count={8}>
                <Pic img={aside} sizes="100vw" />
              </Slats>
            ) : null}
          </div>
        </div>

        <Rise className="mt-[clamp(3rem,6vw,5rem)] grid gap-y-10 border-t border-night-line pt-[clamp(2rem,4vw,3rem)] lg:grid-cols-12 lg:gap-x-12">
          <ProjectFigures project={project} className="lg:col-span-8" />
          <ProjectPartners project={project} className="lg:col-span-4 lg:self-end [&_ul]:lg:justify-end" />
        </Rise>
      </div>
    </section>
  );
}
