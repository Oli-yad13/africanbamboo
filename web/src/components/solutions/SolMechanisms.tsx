"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Kicker } from "@/components/ui";
import { ScrollText } from "@/components/fx/ScrollText";
import { ScrollTrigger } from "@/lib/gsap";
import "./sol-mech.css";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "Our delivery mechanisms.", set in type alone. On wide screens a large
 * step number holds on the left and rolls to the step in play, with the
 * steps listed under it; down the right each step's title and text fill in
 * from a faint shadow to full ink as the scroll reads them. On phones the
 * steps run as a single column, each with its own number.
 *
 * The step in play is read from positions on every scroll update, so a
 * jump or a fling always lands on the right one.
 */
export function SolMechanisms({ mechanisms }: { mechanisms: { title: string; text: string }[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [on, setOn] = useState(0);
  const [fill, setFill] = useState(0);
  const n = mechanisms.length;

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>(":scope > li"));
    const read = (progress: number) => {
      const line = window.innerHeight * 0.5;
      let k = 0;
      items.forEach((li, i) => {
        if (li.getBoundingClientRect().top <= line) k = i;
      });
      setOn(k);
      setFill(progress);
    };
    const st = ScrollTrigger.create({
      trigger: list,
      start: "top 50%",
      end: "bottom 50%",
      onUpdate: (self) => read(self.progress),
      onRefresh: (self) => read(self.progress),
    });
    return () => st.kill();
  }, []);

  return (
    <section aria-labelledby="mechanisms-title" className="sm band">
      <div className="wrap">
        <Kicker>How we deliver</Kicker>
        <ScrollText id="mechanisms-title" className="display sol-h2 mt-5 max-w-[14ch]">
          Our delivery mechanisms.
        </ScrollText>

        <div className="sm-body">
          <div className="sm-aside" aria-hidden="true">
            <div className="sm-hold">
              <div className="sm-big">
                <span className="sm-roll" style={{ "--k": on } as CSSProperties}>
                  {mechanisms.map((m, i) => (
                    <span key={m.title}>{pad(i + 1)}</span>
                  ))}
                </span>
              </div>
              <p className="sm-of">of {pad(n)}</p>
              <span className="sm-rail" style={{ "--fill": fill.toFixed(4) } as CSSProperties} />
              <ul className="sm-index">
                {mechanisms.map((m, i) => (
                  <li key={m.title} data-on={i === on ? "" : undefined} data-past={i < on ? "" : undefined}>
                    {m.title}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ol ref={listRef} className="sm-steps">
            {mechanisms.map((m, i) => (
              <li key={m.title} className="sm-step" data-on={i === on ? "" : undefined}>
                <span className="sm-num" aria-hidden="true">
                  {pad(i + 1)}
                </span>
                <ScrollText as="h3" className="sm-title display">
                  {m.title}
                </ScrollText>
                <ScrollText as="p" className="sm-text">
                  {m.text}
                </ScrollText>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
