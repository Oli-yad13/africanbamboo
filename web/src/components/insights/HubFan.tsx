"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { HubItem } from "@/content/insights";
import type { Img } from "@/content/media";
import { Pic } from "@/components/ui";

/**
 * Three entries fanned like field notes on a desk. They settle into the fan
 * when the page opens, open further apart as the page scrolls, and the one
 * under the pointer lifts out of the stack.
 */
export function HubFan({ cards }: { cards: { item: HubItem; photo: Img }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const set = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.8)));
      el.style.setProperty("--open", p.toFixed(3));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(set);
    };
    set();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div ref={ref} className="ib-fan" aria-hidden="true">
      {cards.map(({ item, photo }, i) => (
        <div key={item.title} className="ib-fan-card" style={{ "--k": i - 1 } as CSSProperties}>
          <div className="ib-fan-photo">
            <Pic img={photo} sizes="(min-width: 1024px) 18vw, 40vw" />
          </div>
          <p className="ib-fan-kind">{item.format && item.format !== item.type ? item.format : item.type}</p>
          <p className="ib-fan-title">{item.title}</p>
        </div>
      ))}
    </div>
  );
}
