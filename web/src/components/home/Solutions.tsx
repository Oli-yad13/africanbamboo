"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { solutions } from "@/content/site";
import { Kicker, Pic } from "@/components/ui";
import { ScrollText } from "@/components/fx/ScrollText";
import "./solutions-cards.css";

/* Each card's own lean and float, so the three never move in step. */
const lean = [
  { r: "-2.4deg", f: "6.4s", fd: "0s", y: "0.6rem" },
  { r: "1.1deg", f: "7.2s", fd: "-2.3s", y: "0rem" },
  { r: "-0.8deg", f: "6.8s", fd: "-4.1s", y: "0.9rem" },
];

/**
 * Three solutions as cards on the page, each with its photo inset at the
 * top. They rise in one after another as the section arrives, then hang in
 * the air at a slight lean, drifting gently; pointing at one straightens
 * it and lifts it towards the reader.
 */
export function Solutions() {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9) {
      el.dataset.sl = "in";
      return;
    }
    el.dataset.sl = "armed";
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.sl = "in";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="solutions" className="band overflow-x-clip">
      <div className="wrap">
        <Kicker>Our solutions</Kicker>
        <ScrollText id="solutions" mode="render" className="display t-h2 mt-5 max-w-[16ch]">
          Three solutions, one nature-based economy.
        </ScrollText>

        <ul ref={list} className="sl-list mt-(--lead)">
          {solutions.map((s, i) => {
            const l = lean[i % lean.length];
            return (
              <li
                key={s.id}
                className="sl-slot"
                style={{ "--i": i, "--r": l.r, "--f": l.f, "--fd": l.fd, "--y": l.y } as CSSProperties}
              >
                <div className="sl-float">
                  <article className="sl-card group">
                    <div className="sl-photo">
                      <Pic img={s.photo} sizes="(min-width: 1024px) 26vw, (min-width: 640px) 60vw, 90vw" />
                    </div>
                    <div className="sl-body">
                      <p className="sl-kicker">{s.kicker}</p>
                      <h3 className="sl-title">
                        <Link href={`/solutions/${s.id}`} className="after:absolute after:inset-0 after:content-['']">
                          {s.title}
                        </Link>
                      </h3>
                      <p className="sl-text">{s.short}</p>
                      <span aria-hidden="true" className="sl-go">
                        <span className="link">Explore</span>
                        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 8h9.5M8.5 3.8 12.7 8l-4.2 4.2" />
                        </svg>
                      </span>
                    </div>
                  </article>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
