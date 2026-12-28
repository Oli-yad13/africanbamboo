"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * The grove at the head of the footer: highland bamboo with "African
 * Bamboo" left standing in the gaps between the culms. As the page reaches
 * its end the grove grows up into place out of the footer.
 */
export function FooterGrove() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const set = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const g = Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh * 0.25)));
      el.style.setProperty("--g", g.toFixed(4));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(set);
    };
    set();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div ref={ref} className="fg" role="img" aria-label="African Bamboo, its name standing in a grove of highland bamboo">
      <div className="fg-grove">
        <Image src="/media/footer-grove.webp" alt="" width={2000} height={378} sizes="100vw" className="fg-img" />
      </div>
    </div>
  );
}
