"use client";

import { useOnce } from "./useOnce";
import { Depth } from "./Depth";
import "./slats.css";

/**
 * A photograph that renders in through split slats, like a screen of cut
 * bamboo opening. The frame first shows as its own ground colour, closed;
 * when it comes into view the slats pull aside one after another and the
 * picture settles from a slight zoom behind them. `axis="x"` stands the
 * slats upright (they open left to right); `axis="y"` lays them flat as
 * blinds (they open top to bottom). As the page scrolls on, the picture
 * drifts in its frame (<Depth>).
 *
 * Driven by useOnce: without script, already on screen at load, or with
 * reduced motion, the slats are open from the start. A fast scroll past the
 * frame still plays it, so a photograph is never left covered.
 */
export function Slats({
  children,
  className = "",
  axis = "x",
  count = 12,
  depth = 8,
  depthWhen,
}: {
  children: React.ReactNode;
  className?: string;
  axis?: "x" | "y";
  count?: number;
  depth?: number;
  depthWhen?: string;
}) {
  const [ref, state] = useOnce<HTMLDivElement>({ margin: "0px 0px -14% 0px" });
  return (
    <div ref={ref} data-slats={state} className={`photo relative ${className}`}>
      {depth > 0 ? (
        <Depth amount={depth} when={depthWhen}>
          {children}
        </Depth>
      ) : (
        children
      )}
      <span aria-hidden="true" className={`slats-screen slats-${axis}`}>
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="slats-slat" style={{ "--i": i } as React.CSSProperties} />
        ))}
      </span>
    </div>
  );
}
