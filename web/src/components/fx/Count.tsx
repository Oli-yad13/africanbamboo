"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A confirmed figure that counts up once when it enters view. The final
 * value is in the markup from the start (and stays for reduced motion);
 * only digits animate, so "350,000" keeps its format.
 */
export function Count({ value, className = "" }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  const target = Number(value.replace(/[^\d.]/g, ""));

  useEffect(() => {
    const el = ref.current;
    if (!el || !Number.isFinite(target) || target === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // already visible: leave it
    const fmt = (n: number) => value.replace(/[\d,.]+/, Math.round(n).toLocaleString("en-US"));
    setShown(fmt(0));
    let raf = 0;
    let done = false;
    const play = () => {
      if (done) return;
      done = true;
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      const t0 = performance.now();
      const dur = 1400;
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 4);
        setShown(p < 1 ? fmt(target * eased) : value);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) play();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    // A fast fling can skip past without the observer seeing it intersect.
    const onScroll = () => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) play();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      done = true;
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [target, value]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}
