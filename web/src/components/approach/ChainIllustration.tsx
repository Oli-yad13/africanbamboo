"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { ChainArt, SCENES, VIEW } from "./chain-art";
import "./chain-illustration.css";

export type ChainStep = { n: number; title: string; solution: string };

const pad = (n: number) => String(n).padStart(2, "0");

/*
 * The story in timeline units. The section holds on one sticky stage while
 * the scroll plays it; everything is scrubbed, so the picture is always in
 * the state its scroll position says, however fast the page moves.
 *
 *  0     the ridges and the slope draw in
 *  1     scene 1 draws: the bare plot, the homestead, the old acacia
 *  2.2   colour washes over it: dawn, eroded soil
 *  3     bamboo and trees come up along the contours; the soil greens
 *  4.4   the material path runs on; the kiln draws, colours, fires
 *  6.4   char comes out and goes back to the plot
 *  7.4   the plant draws and colours; the press comes down
 *  9.6   a board slides out onto the stack
 *  12    hold
 */
const U = 12;
const STEP_AT = [0, 4.4, 7.4];
/** From here the chain is whole, and all three captions stand at full ink. */
const WHOLE_AT = 11;

export function ChainIllustration({ steps, title, desc }: { steps: ChainStep[]; title: string; desc: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      el.dataset.ci = "live";
      const q = gsap.utils.selector(el);
      const frame = q(".ci-frame")[0] as HTMLElement;
      const pan = q(".ci-pan")[0] as HTMLElement;
      const bars = q(".ci-cap-bar");

      const lines = (sel: string) => q(`${sel} .ci-ln`);
      const draw = (targets: Element[], at: number, span: number) => {
        if (!targets.length) return;
        tl.fromTo(
          targets,
          { strokeDasharray: "1 1.2", strokeDashoffset: 1.1 },
          { strokeDashoffset: 0, duration: Math.max(0.35, span * 0.45), stagger: { amount: span * 0.55 }, ease: "power1.inOut" },
          at,
        );
      };
      // The colour front: x is where its solid edge stands, less the width.
      const washTo = (edge: number, at: number, dur: number, first = false) =>
        first
          ? tl.fromTo(q(".ci-wash"), { attr: { x: -VIEW.w - 240 } }, { attr: { x: edge - VIEW.w }, duration: dur, ease: "power1.inOut" }, at)
          : tl.to(q(".ci-wash"), { attr: { x: edge - VIEW.w }, duration: dur, ease: "power1.inOut" }, at);

      // Phones: the panorama is wider than the frame and pans scene to scene.
      // CSS turns --p (0, 1, 2) into the offsets measured here.
      const measure = () => {
        const fw = frame.clientWidth;
        const sw = pan.scrollWidth;
        const over = Math.max(0, sw - fw);
        const mid = SCENES[1];
        const a2 = Math.min(over, Math.max(0, ((mid.from + mid.to) / 2) * (sw / VIEW.w) - fw / 2));
        pan.style.setProperty("--over", String(Math.round(over)));
        pan.style.setProperty("--a2", String(Math.round(a2)));
      };
      measure();

      const setStep = (p: number) => {
        const t = p * U;
        let k = 0;
        STEP_AT.forEach((at, i) => {
          if (t >= at) k = i;
        });
        el.dataset.step = t >= WHOLE_AT ? "all" : String(k);
      };

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top 70%",
          end: "bottom bottom",
          scrub: 0.6,
          onUpdate: (self) => setStep(self.progress),
          onRefresh: (self) => {
            measure();
            setStep(self.progress);
          },
        },
      });

      /* Landscape */
      draw([...lines("[data-layer=ridges]"), ...lines("[data-layer=hill]"), ...lines("[data-layer=clouds]")], 0, 1.3);
      tl.fromTo(q(".ci-clouds"), { x: -30 }, { x: 30, duration: U }, 0);
      tl.fromTo(q(".ci-sun"), { x: -900 }, { x: 0, duration: 10.5, ease: "none" }, 0.6);
      tl.fromTo(q(".ci-sun"), { y: 210 }, { y: 0, duration: 10.5, ease: "power2.out" }, 0.6);
      tl.fromTo(q(".ci-day"), { opacity: 0 }, { opacity: 1, duration: 4, ease: "power1.inOut" }, 5);

      /* Scene 1: the plot */
      draw([...lines(".ci-s1"), ...lines("[data-layer=front]"), ...lines("[data-layer=yard]")], 0.9, 1.6);
      washTo(620, 2.2, 1, true);
      tl.fromTo(q(".ci-restore"), { opacity: 0 }, { opacity: 1, duration: 1.1, ease: "power1.inOut" }, 3.1);
      tl.fromTo(q(".ci-gully"), { opacity: 1 }, { opacity: 0, duration: 0.7 }, 3.1);
      tl.fromTo(
        q(".ci-grow"),
        { scaleY: 0.05, scaleX: 0.6, opacity: 0, transformOrigin: "50% 100%" },
        { scaleY: 1, scaleX: 1, opacity: 1, duration: 0.8, stagger: 0.12, ease: "power2.out" },
        3,
      );
      tl.fromTo(bars[0], { scaleX: 0 }, { scaleX: 1, duration: 4.4 }, 0);

      /* Scene 2: the kiln */
      tl.fromTo(pan, { "--p": 0 }, { "--p": 1, duration: 1.1, ease: "power2.inOut" }, 4.2);
      tl.fromTo(q(".ci-fwd-r"), { attr: { width: 498 } }, { attr: { width: 760 }, duration: 0.9 }, 4.4);
      draw(lines(".ci-s2"), 4.4, 1.3);
      // Each scene's paper and colour wait for it, so nothing shows early.
      tl.fromTo(q(".ci-s2 .ci-paper"), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 4.4);
      tl.fromTo(q(".ci-s2 .ci-fill"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 5.3);
      washTo(1100, 5.3, 1);
      tl.fromTo(q(".ci-flame"), { scale: 0, transformOrigin: "50% 100%" }, { scale: 1, duration: 0.5, ease: "back.out(2)" }, 5.6);
      tl.fromTo(
        q(".ci-smoke > g"),
        { scale: 0.2, opacity: 0, transformOrigin: "50% 50%" },
        { scale: 1, opacity: 1, duration: 1.4, stagger: 0.35, ease: "power1.out" },
        5.8,
      );
      tl.fromTo(
        q(".ci-char"),
        { scale: 0.2, opacity: 0, transformOrigin: "40% 100%" },
        { scale: 1, opacity: 1, duration: 0.7, ease: "power2.out" },
        6.3,
      );
      tl.fromTo(q(".ci-back-r"), { attr: { x: 1000 } }, { attr: { x: 370 }, duration: 1.1, ease: "power1.inOut" }, 6.6);
      tl.fromTo(bars[1], { scaleX: 0 }, { scaleX: 1, duration: 3 }, 4.4);

      /* Scene 3: the plant */
      tl.to(pan, { "--p": 2, duration: 1.1, ease: "power2.inOut" }, 7.2);
      tl.to(q(".ci-fwd-r"), { attr: { width: VIEW.w }, duration: 0.8 }, 7.4);
      draw(lines(".ci-s3"), 7.5, 1.3);
      tl.fromTo(q(".ci-s3 .ci-paper"), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 7.5);
      tl.fromTo(q(".ci-s3 .ci-fill"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 8.4);
      washTo(1600, 8.4, 1);
      tl.fromTo(q(".ci-glint"), { x: 0 }, { x: 420, duration: 1, ease: "power1.inOut" }, 9);
      tl.fromTo(
        q(".ci-steam > g"),
        { scale: 0.2, opacity: 0, transformOrigin: "50% 50%" },
        { scale: 1, opacity: 1, duration: 1.2, ease: "power1.out" },
        8.8,
      );
      tl.fromTo(q(".ci-board, .ci-platen"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 8.8);
      tl.fromTo(q(".ci-platen"), { y: 0 }, { y: 10, duration: 0.4, ease: "power2.in" }, 9.1);
      tl.to(q(".ci-platen"), { y: 0, duration: 0.4, ease: "power2.out" }, 9.55);
      tl.fromTo(
        q(".ci-board"),
        { x: -168, y: 8, scaleX: 0.69, transformOrigin: "0% 0%" },
        { x: 0, y: 0, scaleX: 1, duration: 1.2, ease: "power2.inOut" },
        9.7,
      );
      tl.fromTo(bars[2], { scaleX: 0 }, { scaleX: 1, duration: 3.6 }, 7.4);

      /* Always: material moving along the paths */
      tl.fromTo(q(".ci-dots"), { strokeDashoffset: 0 }, { strokeDashoffset: -220, duration: U }, 0);
      tl.set({}, {}, U);

      setStep(0);
      ScrollTrigger.refresh();
      return () => {
        delete el.dataset.ci;
        delete el.dataset.step;
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} aria-label={title} className="ci">
      <div className="ci-stage wrap">
        <div className="ci-box">
          <div className="ci-frame">
            <div className="ci-pan">
              <ChainArt title={title} desc={desc} />
            </div>
          </div>
          <ol className="ci-caps">
            {steps.map((s) => (
              <li key={s.n} className="ci-cap">
                <span className="ci-cap-n" aria-hidden="true">
                  {pad(s.n)}
                </span>
                <span className="ci-cap-text">
                  <span className="ci-cap-t">{s.title}</span>
                  {s.solution.toLowerCase() === s.title.toLowerCase() ? null : <span className="ci-cap-s">{s.solution}</span>}
                </span>
                <span className="ci-cap-track" aria-hidden="true">
                  <span className="ci-cap-bar" />
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
