"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * The hand-drawn stand at the foot of every page, in two layers. With
 * motion the near layer rises into place a little faster than the far one
 * as the page reaches its end, so the stand opens in depth; both settle
 * exactly where the drawing sits still.
 */
export function FooterStand() {
  const box = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || !back.current || !front.current) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const scrollTrigger = { trigger: el, start: "top bottom", end: "bottom bottom", scrub: 0.5 };
      gsap.fromTo(back.current, { yPercent: 5 }, { yPercent: 0, ease: "none", scrollTrigger });
      gsap.fromTo(front.current, { yPercent: 14 }, { yPercent: 0, ease: "none", scrollTrigger: { ...scrollTrigger } });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={box} aria-hidden="true" className="relative mt-16 h-[clamp(11rem,24vw,22rem)] [mask-image:linear-gradient(180deg,transparent,#000_38%)]">
      <div ref={back} className="absolute inset-0">
        <Image src="/sketches/footer-stand-4-back.webp" alt="" fill sizes="100vw" className="object-cover object-bottom opacity-80" />
      </div>
      <div ref={front} className="absolute inset-0">
        <Image src="/sketches/footer-stand-4-front.webp" alt="" fill sizes="100vw" className="object-cover object-bottom" />
      </div>
    </div>
  );
}
