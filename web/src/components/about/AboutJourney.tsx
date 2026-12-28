"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { journey } from "@/content/about";
import { Kicker, Pic, ToConfirm } from "@/components/ui";
import { ScrollTrigger } from "@/lib/gsap";
import "./about-journey.css";

/* The stage runs on wide screens; phones get a column of cards. */
const STAGE = "(min-width: 1024px) and (min-height: 560px)";

type Layout = "right" | "left" | "full";
type Wipe = "slats" | "blinds" | "iris" | "curtain" | "diagonal" | "slide";

/** Each person's own layout and own way of arriving, after DtMF's stage. */
const STAGING: { layout: Layout; wipe: Wipe }[] = [
  { layout: "right", wipe: "slats" },
  { layout: "full", wipe: "iris" },
  { layout: "left", wipe: "blinds" },
  { layout: "right", wipe: "diagonal" },
  { layout: "full", wipe: "curtain" },
  { layout: "left", wipe: "slats" },
  { layout: "right", wipe: "slide" },
];

const pad = (n: number) => String(n).padStart(2, "0");

/** The reveal of one layer, driven by --p (0 hidden, 1 fully shown). */
function wipeStyle(wipe: Wipe): CSSProperties {
  const mask = (image: string, size: string): CSSProperties => ({
    maskImage: image,
    WebkitMaskImage: image,
    maskSize: size,
    WebkitMaskSize: size,
  });
  switch (wipe) {
    case "slats":
      return mask("linear-gradient(90deg, #000 calc(var(--p) * 100%), transparent 0)", "calc(100% / 14) 100%");
    case "blinds":
      return mask("linear-gradient(180deg, #000 calc(var(--p) * 100%), transparent 0)", "100% calc(100% / 9)");
    case "iris":
      return { clipPath: "circle(calc(var(--p) * 90%) at 60% 50%)" };
    case "curtain":
      return { clipPath: "inset(0 calc((1 - var(--p)) * 50%))" };
    case "diagonal":
      return { clipPath: "polygon(0 0, calc(var(--p) * 200%) 0, calc(var(--p) * 200% - 100%) 100%, 0 100%)" };
    case "slide":
      return { transform: "translate3d(calc((1 - var(--p)) * 100%), 0, 0)" };
  }
}

type Person = (typeof journey.people)[number];

function Name({ p }: { p: Person }) {
  return (
    <>
      {p.name}
      {"surnameToConfirm" in p && p.surnameToConfirm ? (
        <>
          {" "}
          <ToConfirm />
        </>
      ) : null}
    </>
  );
}

function Words({ p, i, n }: { p: Person; i: number; n: number }) {
  return (
    <div className="about-js-words">
      <p className="about-js-count">
        <span>{pad(i + 1)}</span> / {pad(n)}
      </p>
      <h3 className="about-js-name display">
        <Name p={p} />
      </h3>
      <p className="about-js-note">{p.note ?? <ToConfirm />}</p>
    </div>
  );
}

/**
 * The team that shaped African Bamboo, on a pinned stage. The screen holds
 * while the scroll moves from one person to the next; each arrives over the
 * last with its own wipe (slats, an iris, blinds…) and its own layout, the
 * photo eased in from a slight zoom. On phones, a column of cards, each
 * photo opening as it comes up.
 */
export function AboutJourney() {
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const people = journey.people;
  const count = people.length;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const mq = window.matchMedia(STAGE);
    let trigger: ScrollTrigger | null = null;
    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-layer]"));
    let current = -1;
    const apply = (progress: number) => {
      const pos = progress * (count - 1);
      layers.forEach((layer, i) => {
        // Each person holds for the first third of their turn, then the
        // next one arrives over the rest.
        const raw = i === 0 ? 1 : (pos - (i - 1) - 0.3) / 0.7;
        const p = Math.max(0, Math.min(1, raw));
        layer.style.setProperty("--p", String(p * p * (3 - 2 * p)));
      });
      const next = Math.min(count - 1, Math.max(0, Math.floor(pos + 0.35)));
      if (next !== current) {
        current = next;
        setActive(next);
      }
    };
    const setup = () => {
      trigger?.kill();
      trigger = null;
      if (!mq.matches) return;
      apply(0);
      trigger = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => apply(self.progress),
      });
    };
    setup();
    mq.addEventListener("change", setup);
    return () => {
      mq.removeEventListener("change", setup);
      trigger?.kill();
    };
  }, [count]);

  // Phones: each card's photo opens as it arrives.
  useEffect(() => {
    const list = cards.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>("[data-card]"));
    items.forEach((c) => (c.dataset.card = "armed"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.card = "in";
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    items.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <section id="team" aria-labelledby="team-title" data-header-dark className="about-js on-night">
      <header className="wrap about-js-head">
        <Kicker>{journey.kicker}</Kicker>
        <h2 id="team-title" className="about-js-title display">
          {journey.title}
        </h2>
      </header>

      {/* Wide screens: the stage. */}
      <div ref={stage} className="about-js-stage" style={{ height: `${count * 85}svh` }}>
        <div className="about-js-pin">
          {people.map((p, i) => {
            const s = STAGING[i % STAGING.length];
            return (
              <article
                key={p.name}
                data-layer
                data-layout={s.layout}
                aria-hidden={active !== i}
                inert={active !== i}
                className="about-js-layer"
                style={{ zIndex: i, "--p": i === 0 ? 1 : 0, ...(i === 0 ? {} : wipeStyle(s.wipe)) } as CSSProperties}
              >
                <div className="about-js-photo">
                  <Pic img={p.photo} sizes={s.layout === "full" ? "100vw" : "(min-width: 1472px) 52rem, 55vw"} />
                </div>
                <div className="wrap about-js-frame">
                  <Words p={p} i={i} n={count} />
                </div>
              </article>
            );
          })}

          <div className="about-js-foot wrap" aria-hidden="true">
            <span className="about-js-foot-n">
              {pad(active + 1)} / {pad(count)}
            </span>
            <span className="about-js-dots">
              {people.map((p, i) => (
                <span key={p.name} data-on={i <= active ? "" : undefined} />
              ))}
            </span>
          </div>
        </div>
      </div>

      {/* Phones: a column of cards. */}
      <ol ref={cards} className="wrap about-js-cards" aria-label="People who have been part of the journey">
        {people.map((p, i) => (
          <li key={p.name} data-card className="about-js-card">
            <div className="about-js-card-photo">
              <Pic img={p.photo} sizes="100vw" />
            </div>
            <Words p={p} i={i} n={count} />
          </li>
        ))}
      </ol>
    </section>
  );
}
