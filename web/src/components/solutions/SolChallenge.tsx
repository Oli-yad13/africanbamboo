"use client";

import { useEffect, useRef } from "react";
import type { Img } from "@/content/media";
import { ArrowLink, Kicker, Pic } from "@/components/ui";
import { ScrollText } from "@/components/fx/ScrollText";
import { ScrollTrigger } from "@/lib/gsap";
import "./sol-challenge.css";

type Step = {
  problem: { title: string; text: string };
  solution: { title: string; extra?: string };
};

const STAGE = "(min-width: 1024px) and (min-height: 600px)";

/**
 * The problem this solution answers, then the answer, as one turn. Wide:
 * the screen holds on the problem, set over its photograph (which eases
 * back as the scroll runs), and then the answer rises over it on one clean
 * edge. Phones: the same two parts, one after the other, the answer
 * rising in as it arrives. The progress is a single --p on the section.
 */
export function SolChallenge({ step, photo }: { step: Step; photo: Img }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia(STAGE);
    let st: ScrollTrigger | null = null;
    let io: IntersectionObserver | null = null;
    const setup = () => {
      st?.kill();
      io?.disconnect();
      st = null;
      io = null;
      if (mq.matches) {
        el.style.removeProperty("--q");
        st = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (s) => el.style.setProperty("--p", s.progress.toFixed(4)),
          onRefresh: (s) => el.style.setProperty("--p", s.progress.toFixed(4)),
        });
      } else {
        el.style.removeProperty("--p");
        const answer = el.querySelector<HTMLElement>(".sc-answer");
        if (!answer) return;
        answer.dataset.sc = "armed";
        io = new IntersectionObserver(
          ([e]) => {
            if (e.isIntersecting) {
              answer.dataset.sc = "in";
              io?.disconnect();
            }
          },
          { rootMargin: "0px 0px -15% 0px" },
        );
        io.observe(answer);
      }
    };
    setup();
    mq.addEventListener("change", setup);
    return () => {
      mq.removeEventListener("change", setup);
      st?.kill();
      io?.disconnect();
    };
  }, []);

  return (
    <section ref={ref} aria-labelledby="challenge-title" className="sc">
      <div className="sc-pin">
        <div className="sc-problem on-night" data-header-dark>
          <div className="sc-photo">
            <Pic img={photo} sizes="100vw" />
          </div>
          <div className="wrap sc-problem-in">
            <Kicker>The challenge</Kicker>
            <ScrollText id="challenge-title" className="display sc-title">
              {step.problem.title}
            </ScrollText>
            <p className="sc-text">{step.problem.text}</p>
          </div>
        </div>

        <div className="sc-answer">
          <div className="wrap sc-answer-in">
            <p className="sc-label">Our answer</p>
            <p className="display sc-solution">{step.solution.title}</p>
            {step.solution.extra ? <p className="sc-extra">{step.solution.extra}</p> : null}
            <ArrowLink href="/our-approach" className="mt-8">
              See our approach
            </ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
