"use client";

import { useEffect, useRef } from "react";
import { Kicker, Pic } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import type { SolutionGallery } from "./gallery";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "Our delivery mechanisms.": the steps run down the right; on wide screens
 * a photograph holds still on the left and changes as the steps pass, each
 * new one wiping up over the last, with a count and a growing stem beneath.
 * On small screens each photo sits inline with the step it opens.
 *
 * The step in play is read from the scroll position on every update, so a
 * jump or a fling always lands on the right step. Without script the first
 * photo shows and every step reads in full; reduced motion swaps photos
 * without the wipe.
 */
export function SolMechanisms({
  mechanisms,
  stack,
}: {
  mechanisms: { title: string; text: string }[];
  stack: SolutionGallery["stack"];
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const nowRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const frames = Array.from(stackRef.current?.querySelectorAll<HTMLElement>("[data-frame]") ?? []);
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>(":scope > li"));
    let current = -2;

    const set = (active: number, progress: number) => {
      barRef.current?.style.setProperty("--fill", progress.toFixed(4));
      if (active === current) return;
      current = active;
      list.dataset.live = "";
      items.forEach((li, i) => li.toggleAttribute("data-on", i === active));
      const a = Math.max(0, active);
      let shown = 0;
      stack.forEach((s, i) => {
        if (s.from <= a) shown = i;
      });
      frames.forEach((f, i) => (f.dataset.state = i < shown ? "past" : i === shown ? "on" : "next"));
      if (nowRef.current) nowRef.current.textContent = pad(a + 1);
    };

    const read = () => {
      const line = window.innerHeight * 0.55;
      let active = -1;
      items.forEach((li, i) => {
        if (li.getBoundingClientRect().top <= line) active = i;
      });
      return Math.max(0, active);
    };

    const st = ScrollTrigger.create({
      trigger: list,
      start: "top 55%",
      end: "bottom 55%",
      onUpdate: (self) => set(read(), self.progress),
      onRefresh: (self) => set(read(), self.progress),
    });
    return () => {
      st.kill();
      delete list.dataset.live;
      items.forEach((li) => li.removeAttribute("data-on"));
    };
  }, [stack]);

  const opens = new Map(stack.map((s) => [s.from, s.img]));

  return (
    <section aria-labelledby="mechanisms-title" className="sol-mech band">
      <div className="wrap">
        <div className="grid gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Kicker>How we deliver</Kicker>
            <Reveal id="mechanisms-title" className="display sol-h2 mt-5 max-w-[14ch]">
              Our delivery mechanisms.
            </Reveal>
          </div>
        </div>

        <div className="mt-(--lead) grid gap-x-[clamp(1.5rem,3vw,3rem)] lg:grid-cols-12">
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-[calc(var(--header-h)+1.75rem)]">
              <div ref={stackRef} className="sol-stack photo">
                {stack.map((s, i) => (
                  <div key={s.img.src} data-frame data-state={i === 0 ? "on" : "next"} className="sol-frame">
                    <Pic img={s.img} sizes="(min-width: 1472px) 36rem, 40vw" />
                  </div>
                ))}
              </div>
              <div aria-hidden="true" className="mt-5 flex items-center gap-5">
                <p className="t-small shrink-0 tabular-nums text-mute">
                  <span ref={nowRef} className="font-medium text-night">
                    01
                  </span>{" "}
                  / {pad(mechanisms.length)}
                </p>
                <span ref={barRef} className="sol-bar" />
              </div>
            </div>
          </div>

          <ol ref={listRef} className="sol-steps lg:col-span-6 lg:col-start-7">
            {mechanisms.map((m, i) => {
              const img = opens.get(i);
              return (
                <li key={m.title} className="sol-step">
                  {img ? (
                    <div className="photo relative mb-8 aspect-[4/3] lg:hidden">
                      <Pic img={img} sizes="100vw" />
                    </div>
                  ) : null}
                  <span aria-hidden="true" className="sol-step-num">
                    {pad(i + 1)}
                  </span>
                  <h3 className="sol-step-title">{m.title}</h3>
                  <p className="prose-line mt-3 text-mute">{m.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
