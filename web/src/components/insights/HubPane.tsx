"use client";

import { useEffect, useState } from "react";
import type { Img } from "@/content/media";
import { Pic } from "@/components/ui";

/**
 * The tall photograph column beside the chapters (wide screens). It holds
 * while the chapters pass, and each chapter's photograph rises over the
 * last on one clean edge when its chapter reaches the middle of the window.
 */
export function HubPane({ photos }: { photos: Img[] }) {
  const [on, setOn] = useState(0);
  useEffect(() => {
    const chapters = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
    if (!chapters.length) return;
    const pick = () => {
      const line = window.innerHeight * 0.5;
      let k = 0;
      chapters.forEach((c, i) => {
        if (c.getBoundingClientRect().top < line) k = i;
      });
      setOn(k);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    window.addEventListener("resize", pick);
    return () => {
      window.removeEventListener("scroll", pick);
      window.removeEventListener("resize", pick);
    };
  }, []);
  return (
    <div className="ib-pane" aria-hidden="true">
      <div className="ib-pane-hold">
        {photos.map((p, i) => (
          <div key={p.src} className="ib-pane-shot" data-state={i < on ? "past" : i === on ? "on" : "next"}>
            <Pic img={p} sizes="34vw" />
          </div>
        ))}
        <p className="ib-pane-note">
          <span>{String(on + 1)}</span> / {photos.length}
        </p>
      </div>
    </div>
  );
}
