"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { photos, type Img } from "@/content/media";
import { mission } from "@/content/about";
import { Kicker } from "@/components/ui";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import "./about-hero.css";

/* The chain the cards are laid along, left to right: the land, the people,
   the residue, the material, the product. */
const CARDS: Img[] = [
  photos.groveSlope,
  photos.farmerCap,
  photos.splitting,
  photos.kilnFeeding,
  photos.biochar,
  photos.fibreStrands,
  photos.boardWindow,
  photos.decking,
];

/** An arch: the upper half of an ellipse, as fractions of its field. */
type Arch = { cx: number; cy: number; rx: number; ry: number; a0: number; a1: number };
/** Where a card floats before the arch gathers it: fractions of the field, scale, turn, depth. */
type Loose = { x: number; y: number; s: number; r: number; d: number };

const WIDE: { arch: Arch; loose: Loose[] } = {
  arch: { cx: 0.5, cy: 0.86, rx: 0.5, ry: 0.62, a0: 213, a1: 327 },
  /* Each card floats on the side of its seat, so none crosses the words. */
  loose: [
    { x: 0.06, y: 0.7, s: 0.85, r: 9, d: 0.6 },
    { x: 0.1, y: 0.3, s: 1.05, r: -8, d: 1 },
    { x: 0.3, y: 0.17, s: 0.7, r: -5, d: 0.45 },
    { x: 0.46, y: 0.19, s: 0.8, r: 6, d: 0.55 },
    { x: 0.64, y: 0.15, s: 0.72, r: 4, d: 0.5 },
    { x: 0.93, y: 0.3, s: 0.9, r: -6, d: 0.85 },
    { x: 0.94, y: 0.64, s: 1.08, r: 7, d: 1 },
    { x: 0.8, y: 0.91, s: 0.9, r: -9, d: 0.75 },
  ],
};

const NARROW: { arch: Arch; loose: Loose[] } = {
  arch: { cx: 0.5, cy: 1, rx: 0.5, ry: 0.72, a0: 210, a1: 330 },
  loose: [
    { x: 0.13, y: 0.3, s: 1, r: -8, d: 1 },
    { x: 0.42, y: 0.16, s: 0.8, r: 5, d: 0.6 },
    { x: 0.8, y: 0.24, s: 0.85, r: -6, d: 0.7 },
    { x: 0.88, y: 0.66, s: 1.05, r: 8, d: 1 },
    { x: 0.1, y: 0.76, s: 0.85, r: 7, d: 0.65 },
    { x: 0.56, y: 0.52, s: 0.7, r: -4, d: 0.45 },
    { x: 0.3, y: 0.56, s: 0.9, r: -7, d: 0.8 },
    { x: 0.66, y: 0.88, s: 0.9, r: 6, d: 0.75 },
  ],
};

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Card i's seat on the arch, and its fan angle. */
function seat(a: Arch, i: number, n: number) {
  const t = a.a0 + ((a.a1 - a.a0) * i) / (n - 1);
  return { x: a.cx + a.rx * Math.cos(rad(t)), y: a.cy + a.ry * Math.sin(rad(t)), r: (t - 270) * 0.4 };
}

/** The arch as an SVG path in a 100 × 100 box, scaled k around its centre;
    `down` carries its feet on straight down past the bottom edge. */
function archPath(a: Arch, k: number, down: boolean) {
  const rx = a.rx * k * 100;
  const ry = a.ry * k * 100;
  const cx = a.cx * 100;
  const cy = a.cy * 100;
  const foot = down ? 140 : cy;
  return `M ${cx - rx} ${foot} L ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy} L ${cx + rx} ${foot}`;
}

const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const WIDE_MQ = "(min-width: 1024px) and (min-height: 640px)";

/**
 * The About hero. The thesis opens on its name, "The Afromontane Arc," set
 * large and centred, the sentence carried on beneath it. Around it, eight
 * photographs of the work float loose at different depths and lean with
 * the pointer. Scrolling gathers them, in order from land to product, onto
 * the arch drawn behind the words: scattered pieces becoming one coherent
 * thesis. Reduced motion: the gathered arch, still.
 */
export function AboutHero() {
  const ref = useRef<HTMLElement>(null);
  const cut = mission.title.indexOf(",") + 1;
  const name = mission.title.slice(0, cut);
  const rest = mission.title.slice(cut).trim();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();

    mm.add({ wide: WIDE_MQ, live: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
      const { wide, live } = ctx.conditions as { wide: boolean; live: boolean };
      if (!live) return;
      const field = el.querySelector<HTMLElement>(".about-hero-field");
      const cards = gsap.utils.toArray<HTMLElement>(".about-hero-card", el);
      const arcs = el.querySelector<SVGSVGElement>(wide ? ".about-hero-arcs-wide" : ".about-hero-arcs-narrow");
      if (!field || !cards.length) return;
      const geo = wide ? WIDE : NARROW;
      const n = cards.length;
      const seats = cards.map((_, i) => seat(geo.arch, i, n));
      const state = { p: 0, px: 0, py: 0 };
      const intro = cards.map(() => ({ e: 0 }));
      let fw = field.offsetWidth;
      let fh = field.offsetHeight;
      const size = cards.map((c) => ({ w: c.offsetWidth, h: c.offsetHeight }));
      el.dataset.live = "";

      const measure = () => {
        fw = field.offsetWidth;
        fh = field.offsetHeight;
        cards.forEach((c, i) => (size[i] = { w: c.offsetWidth, h: c.offsetHeight }));
      };

      let visible = true;
      const render = () => {
        if (!visible) return;
        const g = ease(Math.min(1, state.p));
        const free = 1 - g * 0.7;
        cards.forEach((c, i) => {
          const l = geo.loose[i];
          const s = seats[i];
          const e = intro[i].e;
          // Loose → seated, then out of the arch's centre on the way in.
          let x = mix(mix(geo.arch.cx, l.x, e), s.x, g) * fw;
          let y = mix(mix(0.62, l.y, e), s.y, g) * fh;
          x += state.px * 34 * l.d * free;
          y += state.py * 22 * l.d * free;
          const k = mix(l.s, 1, g) * mix(0.3, 1, e);
          // On the way in each card spins out of the centre, then settles to its lean.
          const r = mix(mix(l.r + (i % 2 ? 38 : -38), l.r, e), s.r, g);
          const ry = state.px * 12 * free;
          const rx = -state.py * 9 * free;
          c.style.opacity = String(Math.min(1, e * 1.4));
          c.style.filter = e < 0.999 ? `blur(${((1 - e) * 14).toFixed(2)}px)` : "";
          c.style.transform = `translate3d(${x - size[i].w / 2}px, ${y - size[i].h / 2}px, 0) rotate(${r}deg) rotateY(${ry}deg) rotateX(${rx}deg) scale(${k})`;
          c.style.setProperty("--shade", String((1 - l.d) * (1 - g) * 0.5));
        });
      };

      const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
      io.observe(el);
      gsap.ticker.add(render);

      // The load: the arches draw out from the centre, the cards burst out of it.
      const tl = gsap.timeline();
      if (arcs) {
        tl.fromTo(
          arcs,
          { clipPath: "inset(-50% 50% -50% 50%)" },
          { clipPath: "inset(-50% -50% -50% -50%)", duration: 2.4, ease: "power3.inOut" },
          0.2,
        );
      }
      tl.to(intro, { e: 1, duration: 2, ease: "expo.out", stagger: { each: 0.11, from: "center" } }, 0.75);

      // The pointer: near cards lean and drift further than far ones.
      const fine = window.matchMedia("(pointer: fine)").matches;
      const toX = gsap.quickTo(state, "px", { duration: 1.1, ease: "power3.out" });
      const toY = gsap.quickTo(state, "py", { duration: 1.1, ease: "power3.out" });
      const onMove = (ev: PointerEvent) => {
        toX((ev.clientX / window.innerWidth) * 2 - 1);
        toY((ev.clientY / window.innerHeight) * 2 - 1);
      };
      if (fine) window.addEventListener("pointermove", onMove, { passive: true });

      // The scroll gathers them. Wide, the stage holds while it happens and
      // rests a beat once they're seated; narrow, it happens as the field leaves.
      const toP = gsap.quickTo(state, "p", { duration: 0.5, ease: "power2.out" });
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: wide ? "bottom bottom" : () => `+=${field.offsetHeight * 0.8}`,
        onUpdate: (self) => toP(Math.min(1, self.progress / (wide ? 0.82 : 1))),
        onRefresh: (self) => {
          measure();
          state.p = Math.min(1, self.progress / (wide ? 0.82 : 1));
        },
      });
      const onResize = () => measure();
      window.addEventListener("resize", onResize);

      return () => {
        st.kill();
        tl.kill();
        io.disconnect();
        gsap.ticker.remove(render);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("resize", onResize);
        delete el.dataset.live;
        arcs?.style.removeProperty("clip-path");
        cards.forEach((c) => {
          c.style.removeProperty("opacity");
          c.style.removeProperty("transform");
          c.style.removeProperty("--shade");
          c.style.removeProperty("filter");
        });
      };
    });

    return () => mm.revert();
  }, []);

  const vars = (i: number) => {
    const w = seat(WIDE.arch, i, CARDS.length);
    const m = seat(NARROW.arch, i, CARDS.length);
    const img = CARDS[i];
    return {
      "--wx": pct(w.x),
      "--wy": pct(w.y),
      "--wr": `${w.r.toFixed(2)}deg`,
      "--nx": pct(m.x),
      "--ny": pct(m.y),
      "--nr": `${m.r.toFixed(2)}deg`,
      "--ratio": `${img.w} / ${img.h}`,
      "--wide": img.w > img.h ? 1.22 : 1,
    } as CSSProperties;
  };

  const arcs = (a: Arch, cls: string, down: boolean) => (
    <svg className={`about-hero-arcs ${cls}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {[0.8, 1, 1.2].map((k) => (
        <path key={k} d={archPath(a, k, down)} vectorEffect="non-scaling-stroke" data-main={k === 1 ? "" : undefined} />
      ))}
    </svg>
  );

  return (
    <section ref={ref} id="mission" data-header-dark aria-labelledby="mission-title" className="about-hero on-night">
      <div className="about-hero-stage">
        <div className="about-hero-field">
          {arcs(WIDE.arch, "about-hero-arcs-wide", true)}
          {arcs(NARROW.arch, "about-hero-arcs-narrow", false)}
          {CARDS.map((img, i) => (
            <div key={img.src} className="about-hero-card photo" style={vars(i)}>
              <Image src={img.src} alt={img.alt} fill loading="eager" sizes="(min-width: 1024px) 15vw, 26vw" className="object-cover" style={img.pos ? { objectPosition: img.pos } : undefined} />
            </div>
          ))}
        </div>

        <div className="about-hero-copy wrap">
          <Kicker className="about-hero-kicker">{mission.kicker}</Kicker>
          <h1 id="mission-title" className="about-hero-title">
            <span className="about-hero-name display">
              {name.split(" ").map((w, i) => (
                <span key={i}>
                  <span className="about-hero-mask">
                    <span className="about-hero-word" style={{ "--i": i } as CSSProperties}>
                      {w}
                    </span>
                  </span>
                  {i < name.split(" ").length - 1 ? " " : null}
                </span>
              ))}
            </span>{" "}
            <span className="about-hero-rest display">
              {rest.split(" ").map((w, i, all) => (
                <span key={i}>
                  <span className="about-hero-rw" style={{ "--i": i } as CSSProperties}>
                    {w}
                  </span>
                  {i < all.length - 1 ? " " : null}
                </span>
              ))}
            </span>
          </h1>
          <p className="about-hero-text">{mission.text}</p>
        </div>
      </div>
    </section>
  );
}
