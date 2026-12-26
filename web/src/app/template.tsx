"use client";

import { useEffect } from "react";

/* The first page is served whole; only pages reached by navigating in the
   site surface in (see .page-in). Kept per tab, outside React state, so the
   server render and the first client render always agree. */
let first = true;

export default function Template({ children }: { children: React.ReactNode }) {
  const arriving = !first;
  useEffect(() => {
    first = false;
  }, []);
  return <div className={arriving ? "page-in" : undefined}>{children}</div>;
}
