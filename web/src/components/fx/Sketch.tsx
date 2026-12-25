"use client";

import type { Plate } from "@/content/media";
import { useOnce } from "./useOnce";

/**
 * A freehand pen sketch, inked in the current colour (navy on paper, pale
 * on navy). The first time it scrolls into view the line draws itself in
 * from the left; already on screen, without script or with reduced motion
 * it is simply there, whole. Decorative: the copy beside it says the same.
 */
export function Sketch({ plate, className = "" }: { plate: Plate; className?: string }) {
  const [ref, state] = useOnce<HTMLSpanElement>({ margin: "0px 0px -15% 0px" });
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-draw={state}
      className={`sketch ${className}`}
      style={{ "--plate": `url(${plate.src})`, aspectRatio: `${plate.w} / ${plate.h}` } as React.CSSProperties}
    />
  );
}
