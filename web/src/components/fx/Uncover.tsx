"use client";

import { useOnce } from "./useOnce";
import { Depth } from "./Depth";

/**
 * A photo frame that opens from a smaller window once, with the image
 * settling inside; then, as the page scrolls on, the image drifts a little
 * slower than its frame (<Depth>). `depth={0}` keeps the image fixed in the
 * frame (where something else moves it); `depthWhen` limits the drift to a
 * media query.
 */
export function Uncover({
  children,
  className = "",
  depth = 8,
  depthWhen,
}: {
  children: React.ReactNode;
  className?: string;
  depth?: number;
  depthWhen?: string;
}) {
  const [ref, state] = useOnce<HTMLDivElement>({ margin: "0px 0px -8% 0px" });
  return (
    <div ref={ref} data-uncover={state} className={`photo relative ${className}`}>
      {depth > 0 ? (
        <Depth amount={depth} when={depthWhen}>
          {children}
        </Depth>
      ) : (
        children
      )}
    </div>
  );
}
