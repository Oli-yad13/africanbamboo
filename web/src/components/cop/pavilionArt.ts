/**
 * The Bamboo Cloud Pavilion as a pen drawing, generated from a seeded hand
 * so it is the same on every render: the ground, clusters of bamboo poles,
 * and a cloud of stacked slats. Each stroke carries when it is drawn (t)
 * and over how long (w), as fractions of the hero's scroll.
 */

export type Stroke = { d: string; t: number; w: number; tone: "sky" | "paper" | "dim" };

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const f = (n: number) => n.toFixed(1);

const CLOUD: [number, number, number, number][] = [
  [235, 252, 150, 68],
  [385, 214, 160, 86],
  [545, 198, 172, 96],
  [705, 222, 160, 80],
  [835, 262, 112, 58],
  [150, 290, 92, 44],
  [470, 268, 230, 70],
  [650, 276, 220, 64],
];
const UNDERSIDE = 336;
const GROUND = 520;

function inside(x: number, y: number) {
  if (y > UNDERSIDE) return false;
  return CLOUD.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
}

export function pavilionStrokes(): Stroke[] {
  const r = rng(32);
  const out: Stroke[] = [];

  /* The ground: one long wobbling line. */
  let g = `M 40 ${f(GROUND + 1)}`;
  for (let x = 80; x <= 960; x += 40) g += ` L ${x} ${f(GROUND + (r() - 0.5) * 2.2)}`;
  out.push({ d: g, t: 0, w: 0.12, tone: "dim" });

  /* Columns: clusters of three poles, drawn from the ground up, with nodes. */
  const cols = [205, 305, 425, 525, 615, 725, 825];
  cols.forEach((cx, j) => {
    for (let k = -1; k <= 1; k++) {
      const x0 = cx + k * 7 + (r() - 0.5) * 3;
      const x1 = x0 + k * 5 + (r() - 0.5) * 4;
      let d = `M ${f(x0)} ${GROUND} L ${f(x1)} ${UNDERSIDE - 2}`;
      for (let y = GROUND - 34; y > UNDERSIDE + 10; y -= 36 + r() * 8) {
        const x = x0 + ((x1 - x0) * (GROUND - y)) / (GROUND - UNDERSIDE);
        d += ` M ${f(x - 3.5)} ${f(y)} L ${f(x + 3.5)} ${f(y)}`;
      }
      out.push({ d, t: 0.04 + j * 0.025 + (k + 1) * 0.008, w: 0.16, tone: "paper" });
    }
  });

  /* The canopy: rows of slats, laid from the underside up. */
  const rows: number[] = [];
  for (let y = UNDERSIDE; y >= 100; y -= 8) rows.push(y);
  rows.forEach((y, i) => {
    let d = "";
    let x = 50;
    while (x < 950) {
      while (x < 950 && !inside(x, y)) x += 2;
      if (x >= 950) break;
      let end = x;
      while (end < 950 && inside(end, y)) end += 2;
      let s = x + r() * 8;
      while (s < end - 8) {
        const len = Math.min(20 + r() * 30, end - s);
        const tilt = (r() - 0.5) * 2.4;
        d += `M ${f(s)} ${f(y + tilt / 2)} L ${f(s + len)} ${f(y - tilt / 2)} `;
        s += len + 4 + r() * 9;
      }
      x = end + 2;
    }
    if (d) out.push({ d: d.trim(), t: 0.24 + (i / rows.length) * 0.4, w: 0.09, tone: i % 3 === 0 ? "paper" : "sky" });
  });

  /* People under the canopy, for scale. */
  [262, 468, 662, 792].forEach((x, i) => {
    const d = `M ${x} 482 m -5.5 0 a 5.5 5.5 0 1 0 11 0 a 5.5 5.5 0 1 0 -11 0 M ${x} 488 L ${x} 506 M ${x} 506 L ${x - 4.5} ${GROUND} M ${x} 506 L ${x + 4.5} ${GROUND} M ${x - 6} 493 L ${x + 6} 493`;
    out.push({ d, t: 0.6 + i * 0.03, w: 0.08, tone: "paper" });
  });

  return out;
}
