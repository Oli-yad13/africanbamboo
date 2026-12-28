"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { photos } from "@/content/media";
import { site, projects } from "@/content/site";
import { Btn } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { Mist } from "@/components/fx/Mist";

/**
 * Looking up through the bamboo canopy, with fog rolling across the right
 * of the frame. The headline and one button sit left; project 01's
 * figures run along a hairline at the foot. The fog parts around the
 * pointer and lifts as the page scrolls. Reduced motion or no WebGL: the
 * photograph under a still veil.
 */
/** Project 01 is the one whose figures the team has confirmed. */
const lead = projects[0];

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const progress = useRef(0);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = el.offsetHeight || 1;
      const p = Math.min(1, Math.max(0, window.scrollY / (h * 0.85)));
      progress.current = p;
      if (photo.current && !still) photo.current.style.transform = `translate3d(0, ${p * 12}%, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={section}
      data-header-dark
      aria-labelledby="hero-title"
      className="on-night relative isolate flex min-h-[100svh] items-end overflow-hidden"
    >
      <div ref={photo} className="absolute inset-0 -z-20 will-change-transform">
        <div className="intro-settle absolute inset-0">
          <Image
            src={photos.bambooCanopy.src}
            alt={photos.bambooCanopy.alt}
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-[50%_40%] brightness-[0.62] saturate-[0.85]"
          />
        </div>
      </div>
      {/* Still veil: the whole effect when the live fog can't run, a base when it can. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(45%_60%_at_88%_45%,rgb(225_232_236/0.22),transparent_70%),radial-gradient(40%_30%_at_70%_95%,rgb(225_232_236/0.16),transparent_70%)]"
      />
      <Mist progress={progress} className="absolute inset-0 -z-10 size-full" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(6_20_24/0.55)_0%,rgb(6_20_24/0.2)_55%,transparent_80%),linear-gradient(180deg,rgb(6_17_43/0.5)_0%,transparent_25%,transparent_60%,rgb(6_17_43/0.75)_100%)]"
      />

      <div className="wrap flex w-full flex-col">
        <div className="pt-28 pb-[clamp(2.5rem,7vh,5rem)]">
          <Reveal as="h1" id="hero-title" immediate className="max-w-[25ch] text-[clamp(2rem,3.7vw,3.75rem)] leading-[1.08] font-semibold tracking-[-0.025em]">
            {site.description}
          </Reveal>
          <div className="intro-fade mt-[clamp(1.75rem,3.5vw,2.5rem)]" style={{ "--d": "0.9s" } as React.CSSProperties}>
            <Btn href="/our-approach">See our approach</Btn>
          </div>
        </div>

        <div className="border-t border-paper/30 pt-6 pb-[clamp(1.75rem,4vh,3rem)] lg:grid lg:grid-cols-12 lg:gap-8">
          <p className="intro-fade text-[0.875rem] leading-snug text-paper/70 lg:col-span-3" style={{ "--d": "1.1s" } as React.CSSProperties}>
            Project {lead.n}: {lead.title}
            <span className="block">{lead.location}</span>
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 lg:col-span-9 lg:mt-0">
            {lead.figures.map((f, i) => (
              <div key={f.label} className="intro-fade" style={{ "--d": `${1.2 + i * 0.1}s` } as React.CSSProperties}>
                <dt className="sr-only">{f.label}</dt>
                <dd>
                  <span className="block text-[clamp(1.9rem,3vw,2.9rem)] leading-none font-semibold tracking-[-0.02em] tabular-nums">{f.value}</span>
                  <span aria-hidden="true" className="mt-2 block max-w-[18ch] text-[0.875rem] leading-snug text-paper/85">{f.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
