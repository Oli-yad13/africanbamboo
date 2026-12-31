"use client";

import { Pic } from "@/components/ui";
import { useOnce } from "@/components/fx/useOnce";
import type { Img } from "@/content/media";

/**
 * A pathway's photograph on the home approach: a tall rounded frame with the
 * pathway's number set into a notch cut from its top corner, the name and a
 * short caption beneath. As the row arrives the frame opens upward out of a
 * narrower clip while the picture settles from a slight zoom, and a sky
 * wash comes up behind it. Plays once, also with reduced motion (site
 * policy: one-shot reveals always run).
 */
export function ApproachPhoto({ img, n, title, caption }: { img: Img; n: number; title: string; caption: string }) {
  const [ref, state] = useOnce<HTMLElement>({ margin: "0px 0px -15% 0px" });
  return (
    <figure ref={ref} className="ar-fig" data-ap={state}>
      <div className="ar-frame">
        <Pic img={img} sizes="(min-width: 1472px) 36rem, (min-width: 900px) 38vw, (min-width: 640px) 36rem, 92vw" className="ar-img" />
        <span className="ar-notch" aria-hidden="true">
          {String(n).padStart(2, "0")}
        </span>
      </div>
      <figcaption className="ar-cap">
        <span className="ar-name">{title}</span>
        <span className="ar-cap-text">{caption}</span>
      </figcaption>
    </figure>
  );
}
