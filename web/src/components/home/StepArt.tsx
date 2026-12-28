"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import "./step-art.css";

/*
 * Three continuous-line drawings in a ring, one per approach step, drawn
 * with the claude-drawing-skill LineArt engine (one pen line with real
 * pressure, a touch of sky on the thing being made): a farmer kneeling to
 * plant a bamboo seedling; a woman scattering biochar from her basket, a
 * sprout coming up where it lands; a worker carrying an engineered bamboo
 * board past a finished stack.
 *
 * When a ring scrolls into view it draws itself, then the figure is drawn
 * by one pen from the engine's draw-on map (<kind>-t.png: the order in
 * which the pen inks each pixel, and how much), and the finished drawing
 * settles in with its colour. It plays for everyone, reduced-motion
 * settings included (site policy: one-shot reveals always run; only
 * endless loops stop). No script, or already on screen at load: the
 * finished drawing, still.
 */

const ALT = {
  plant: "a farmer kneels to plant a bamboo seedling",
  scatter: "a woman scatters biochar from her basket onto the soil, where a sprout is coming up",
  board: "a worker carries an engineered bamboo board on his shoulder past a stack of finished boards",
  meet: "two people meet over a bamboo seedling: a farmer hands it to a partner",
} as const;

type Kind = keyof typeof ALT;

const DIR = "/illustrations/approach";
const DRAW_MS = 2600;
const RING_MS = 450;
const INK: [number, number, number] = [10, 26, 62];

type Map = { w: number; h: number; order: Uint32Array; cover: Uint8Array };

/** Read the draw-on map and sort its ink pixels by when the pen reaches them. */
async function loadMap(url: string): Promise<Map> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(String(res.status));
  const bmp = await createImageBitmap(await res.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const { width: w, height: h } = bmp;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no 2d");
  ctx.drawImage(bmp, 0, 0);
  bmp.close();
  const px = ctx.getImageData(0, 0, w, h).data;
  const count = new Uint32Array(65537);
  let n = 0;
  for (let i = 0; i < w * h; i++) {
    if (px[i * 4 + 2]) {
      count[((px[i * 4] << 8) | px[i * 4 + 1]) + 1]++;
      n++;
    }
  }
  for (let t = 1; t < count.length; t++) count[t] += count[t - 1];
  const order = new Uint32Array(n);
  const cover = new Uint8Array(n);
  for (let i = 0; i < w * h; i++) {
    const b = px[i * 4 + 2];
    if (!b) continue;
    const at = count[(px[i * 4] << 8) | px[i * 4 + 1]]++;
    order[at] = i;
    cover[at] = b;
  }
  return { w, h, order, cover };
}

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) * 0.35 + x * 0.65;

/** `ring={false}` draws the figure alone, with no ring round it (the contact page). */
export function StepArt({ kind, label, ring = true }: { kind: Kind; label: string; ring?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    const canvas = cvs.current;
    if (!el || !canvas) return;
    const r0 = el.getBoundingClientRect();
    if (r0.top < window.innerHeight * 0.92 && r0.bottom > 0) return; // on screen at load: stay finished
    el.dataset.sa = "armed";

    let map: Promise<Map | null> | null = null;
    const fetchMap = () => (map ??= loadMap(`${DIR}/${kind}-t.png`).catch(() => null));
    let raf = 0;
    let timer = 0;
    let gone = false;
    let played = false;

    const finish = () => {
      if (!gone) el.dataset.sa = "done";
    };

    const draw = (m: Map) => {
      canvas.width = m.w;
      canvas.height = m.h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return finish();
      const img = ctx.createImageData(m.w, m.h);
      const d = img.data;
      const n = m.order.length;
      let k = 0;
      let t0 = 0;
      const step = (now: number) => {
        if (gone) return;
        if (!t0) t0 = now;
        const p = Math.min(1, (now - t0) / DRAW_MS);
        const to = p >= 1 ? n : Math.floor(ease(p) * n);
        if (to > k) {
          let x0 = m.w, y0 = m.h, x1 = 0, y1 = 0;
          for (; k < to; k++) {
            const i = m.order[k];
            const o = i * 4;
            d[o] = INK[0];
            d[o + 1] = INK[1];
            d[o + 2] = INK[2];
            d[o + 3] = m.cover[k];
            const x = i % m.w;
            const y = (i - x) / m.w;
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
          ctx.putImageData(img, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
        }
        if (p < 1) raf = requestAnimationFrame(step);
        else timer = window.setTimeout(finish, 150);
      };
      raf = requestAnimationFrame(step);
    };

    const play = () => {
      if (played) return;
      played = true;
      io.disconnect();
      pre.disconnect();
      window.removeEventListener("scroll", onScroll);
      el.dataset.sa = "in";
      const started = performance.now();
      fetchMap().then((m) => {
        if (gone) return;
        if (!m) return finish();
        const wait = ring ? Math.max(0, RING_MS - (performance.now() - started)) : 0;
        timer = window.setTimeout(() => draw(m), wait);
      });
    };

    const pre = new IntersectionObserver(([e]) => e.isIntersecting && fetchMap(), { rootMargin: "900px 0px" });
    const io = new IntersectionObserver(([e]) => e.isIntersecting && play(), { rootMargin: "0px 0px -15% 0px" });
    // A fast fling can carry the ring past the fold between two frames.
    const onScroll = () => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.85) play();
    };
    pre.observe(el);
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      gone = true;
      pre.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [kind, ring]);

  return (
    <div ref={ref} className="sa">
      {ring && (
        <svg className="sa-ring" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="92" pathLength={1} />
        </svg>
      )}
      <Image
        className="sa-img"
        src={`${DIR}/${kind}.webp`}
        alt={`${label}: ${ALT[kind]}`}
        width={1200}
        height={1200}
        sizes="21rem"
        unoptimized
      />
      <canvas ref={cvs} className="sa-cv" aria-hidden="true" />
    </div>
  );
}
