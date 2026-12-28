import type React from "react";

/**
 * The drawing behind <ChainIllustration>: one highland landscape, read left
 * to right as the value chain. A smallholder plot on the slope (restored with
 * highland bamboo and indigenous trees), the biochar kiln in the yard (its
 * char going back to the plot), and the low-carbon plant pressing boards.
 *
 * Every shape is drawn three times over, from the same data: once in paper
 * white (so things in front hide the lines behind before any colour comes),
 * once in colour under the wash mask, and once as a navy line the scroll can
 * draw. Markup is the finished picture; script sets the earlier states.
 */

export const VIEW = { y: 80, w: 1600, h: 680 };

/** Where each scene sits across the panorama (for captions and panning). */
export const SCENES = [
  { from: 0, to: 600 },
  { from: 600, to: 1080 },
  { from: 1080, to: 1600 },
];

type Part = {
  d: string;
  /** Fill colour. No fill: line only. */
  f?: string;
  /** Line path if it differs from the fill outline; false for no line. */
  ln?: string | false;
  /** Line weight (default 1.8). */
  w?: number;
  /** Faint line, for distance. */
  soft?: boolean;
  t?: string;
};

const C = {
  night: "#0a1a3e",
  haze1: "#d3e0ec",
  haze2: "#b9cfd4",
  hill: "#b8c68f",
  hillDeep: "#a5b77e",
  yard: "#eadcb8",
  grass: "#a6c47c",
  soil: "#d4a679",
  eroded: "#bb895c",
  green: "#a3c474",
  greenStrip: "#94b968",
  crop: "#6f9c47",
  culm: "#8db15b",
  culmBack: "#73984a",
  leaf1: "#4f8139",
  leaf2: "#6f9f48",
  leaf3: "#5d8f40",
  canopy: "#6d9a4a",
  canopyDeep: "#557f3c",
  juniper: "#4e7b46",
  juniperDeep: "#3e6639",
  bark: "#6b4a35",
  straw: "#e2c385",
  strawDeep: "#c9a259",
  strawCut: "#9b7438",
  mud: "#ecd9b6",
  mudDeep: "#dcc296",
  thatch: "#c9a058",
  thatchDeep: "#b08843",
  char: "#2f343c",
  charLit: "#4a515c",
  steel: "#7b8797",
  steelLit: "#98a3b1",
  steelDeep: "#5d6878",
  brick: "#bd6e4f",
  brickLit: "#cf8a6c",
  brickDeep: "#9b563d",
  flame: "#f0a043",
  flameCore: "#f8d27a",
  wall: "#f1f5f9",
  wallSide: "#d2dde8",
  gable: "#c3d1e0",
  roof: "#5d6878",
  solar: "#1f62b8",
  solarGrid: "#7cc3ee",
  glass: "#acd4ef",
  interior: "#1d2b4b",
  sack: "#e4d3ad",
  shadow: "rgba(70, 48, 16, 0.13)",
  cloud: "#ffffff",
  smoke: "#eef2f6",
};

/* Geometry helpers ---------------------------------------------------- */

const r1 = (n: number) => Math.round(n * 10) / 10;
type Pt = [number, number];
type Bez = [number, number, number, number, number, number, number, number];

const bez = (b: Bez, t: number): Pt => {
  const u = 1 - t;
  return [
    u * u * u * b[0] + 3 * u * u * t * b[2] + 3 * u * t * t * b[4] + t * t * t * b[6],
    u * u * u * b[1] + 3 * u * u * t * b[3] + 3 * u * t * t * b[5] + t * t * t * b[7],
  ];
};
const tan = (b: Bez, t: number): Pt => {
  const u = 1 - t;
  const x = 3 * u * u * (b[2] - b[0]) + 6 * u * t * (b[4] - b[2]) + 3 * t * t * (b[6] - b[4]);
  const y = 3 * u * u * (b[3] - b[1]) + 6 * u * t * (b[5] - b[3]) + 3 * t * t * (b[7] - b[5]);
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
const P = (p: Pt) => `${r1(p[0])} ${r1(p[1])}`;

/** A culm as a filled, tapering tube along a curve. */
function tube(b: Bez, w0: number, w1: number, steps = 10) {
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y] = bez(b, t);
    const [tx, ty] = tan(b, t);
    const w = (w0 + (w1 - w0) * t) / 2;
    left.push([x - ty * w * -1, y - tx * w]);
    right.push([x + ty * w * -1, y + tx * w]);
  }
  return `M${left.map(P).join("L")}L${right.reverse().map(P).join("L")}Z`;
}

/** The nodes of a culm: short rings across the tube. */
function nodes(b: Bez, w0: number, w1: number, ts: number[]) {
  return ts
    .map((t) => {
      const [x, y] = bez(b, t);
      const [tx, ty] = tan(b, t);
      const w = (w0 + (w1 - w0) * t) / 2 + 0.8;
      return `M${P([x + ty * w, y - tx * w])}L${P([x - ty * w, y + tx * w])}`;
    })
    .join("");
}

/** A lanceolate bamboo leaf from p, pointing along angle a (degrees). */
function leaf(p: Pt, a: number, len: number, wid: number) {
  const r = (a * Math.PI) / 180;
  const d: Pt = [Math.cos(r), Math.sin(r)];
  const n: Pt = [-d[1], d[0]];
  const at = (s: number, o: number): Pt => [p[0] + d[0] * len * s + n[0] * wid * o, p[1] + d[1] * len * s + n[1] * wid * o];
  // A slight droop: the tip falls a little below the straight line.
  const tip: Pt = [p[0] + d[0] * len, p[1] + d[1] * len + len * 0.12];
  return `M${P(p)}C${P(at(0.25, 0.55))} ${P(at(0.7, 0.4))} ${P(tip)}C${P(at(0.7, -0.3))} ${P(at(0.25, -0.5))} ${P(p)}Z`;
}

/* The bamboo clump (drawn once, used across the plot) ----------------- */

type Culm = { b: Bez; w: [number, number]; back?: boolean };
const CULMS: Culm[] = [
  { b: [-12, 0, -20, -50, -40, -100, -72, -140], w: [4.6, 2.2], back: true },
  { b: [12, 0, 20, -56, 40, -110, 70, -150], w: [4.8, 2.4], back: true },
  { b: [-3, 0, -5, -70, -12, -130, -22, -184], w: [5, 2.6], back: true },
  { b: [-8, 0, -12, -62, -26, -122, -48, -168], w: [6, 3] },
  { b: [-1, 0, 0, -74, 2, -140, 4, -200], w: [6.6, 3.2] },
  { b: [5, 0, 9, -64, 20, -124, 38, -178], w: [6, 3] },
  { b: [9, 0, 16, -46, 32, -92, 58, -126], w: [5.2, 2.6] },
];

/**
 * Culms with their nodes, and leaves in drooping fans from the upper nodes:
 * the back culms' leaves darker and unlined, so the clump reads as a mass.
 */
function clumpParts() {
  const culms: { d: string; f: string; n: string; back?: boolean }[] = [];
  const back: string[] = [];
  const front: { d: string; f: string }[] = [];
  const greens = [C.leaf2, C.leaf3, "#82b052"];
  CULMS.forEach((c, ci) => {
    culms.push({
      d: tube(c.b, c.w[0], c.w[1]),
      f: c.back ? C.culmBack : C.culm,
      n: nodes(c.b, c.w[0], c.w[1], [0.14, 0.29, 0.43, 0.56, 0.68, 0.79, 0.89]),
      back: c.back,
    });
    const lean = c.b[6] - c.b[0] >= 0 ? 1 : -1;
    const ts = [0.6, 0.71, 0.81, 0.9, 1];
    ts.forEach((t, fi) => {
      const p = bez(c.b, t);
      const top = fi === ts.length - 1;
      const side = top ? lean : (fi + ci) % 2 ? 1 : -1;
      const fan = top ? [-64, -36, -10, 16] : [-12, 8, 28, 48];
      fan.forEach((a, li) => {
        const ang = side > 0 ? a : 180 - a;
        const len = (top ? 21 : 27) - li * 1.2 + ((ci * 3 + li + fi) % 4) * 1.4;
        const d = leaf(p, ang, len, 4.6);
        if (c.back) back.push(d);
        else front.push({ d, f: greens[(ci + fi + li) % 3] });
      });
    });
  });
  return { culms, back: back.join(""), front };
}
const CLUMP = clumpParts();

/* Field geometry: the plot is a curved quad on the slope ------------- */

/** One furrow across the plot at depth t (0 top edge, 1 bottom edge). */
const row = (t: number): Bez => [-20, 494 + 206 * t, 120 + 60 * t, 470 + 210 * t, 320 + 80 * t, 444 + 196 * t, 478 + 90 * t, 456 + 166 * t];
const rowD = (b: Bez) => `M${P([b[0], b[1]])}C${P([b[2], b[3]])} ${P([b[4], b[5]])} ${P([b[6], b[7]])}`;
const band = (t0: number, t1: number) => {
  const a = row(t0);
  const b = row(t1);
  return `${rowD(a)}L${P([b[6], b[7]])}C${P([b[4], b[5]])} ${P([b[2], b[3]])} ${P([b[0], b[1]])}Z`;
};
const onField = (t: number, u: number) => bez(row(t), u);

/* Layers --------------------------------------------------------------- */

const RIDGES: Part[] = [
  {
    d: "M0 318C90 286 160 262 236 270C312 278 360 236 438 226C520 216 566 262 650 268C742 274 800 224 892 214C980 204 1040 248 1120 252C1210 256 1270 206 1360 198C1450 190 1520 236 1600 240V760H0Z",
    ln: "M0 318C90 286 160 262 236 270C312 278 360 236 438 226C520 216 566 262 650 268C742 274 800 224 892 214C980 204 1040 248 1120 252C1210 256 1270 206 1360 198C1450 190 1520 236 1600 240",
    f: C.haze1,
    soft: true,
    w: 1.4,
  },
  {
    d: "M0 384C100 356 180 338 270 344C370 352 430 318 520 312C610 306 690 346 790 350C890 354 950 316 1050 308C1150 300 1210 340 1310 338C1410 336 1480 304 1600 306V760H0Z",
    ln: "M0 384C100 356 180 338 270 344C370 352 430 318 520 312C610 306 690 346 790 350C890 354 950 316 1050 308C1150 300 1210 340 1310 338C1410 336 1480 304 1600 306",
    f: C.haze2,
    soft: true,
    w: 1.5,
  },
];

const tinyJuniper = (x: number, y: number, h = 22): Part => ({
  d: `M${x} ${y - h}C${x + 4} ${y - h * 0.6} ${x + 7} ${y - h * 0.3} ${x + 6} ${y}H${x - 6}C${x - 7} ${y - h * 0.3} ${x - 4} ${y - h * 0.6} ${x} ${y - h}Z`,
  f: C.juniper,
  w: 1.2,
});

const HILL: Part[] = [
  {
    d: "M0 446C90 414 190 396 300 400C410 404 490 432 590 462C690 492 800 498 900 486C1000 474 1080 452 1180 454C1290 456 1380 470 1480 466C1540 464 1580 458 1600 456V760H0Z",
    ln: "M0 446C90 414 190 396 300 400C410 404 490 432 590 462C690 492 800 498 900 486C1000 474 1080 452 1180 454C1290 456 1380 470 1480 466C1540 464 1580 458 1600 456",
    f: C.hill,
  },
  // The lower fold of the hill, under the plot.
  tinyJuniper(612, 474, 20),
  tinyJuniper(636, 480, 24),
  tinyJuniper(1012, 474, 22),
  tinyJuniper(1036, 468, 26),
  tinyJuniper(1062, 464, 20),
  tinyJuniper(1512, 468, 24),
  tinyJuniper(1540, 466, 20),
  tinyJuniper(1570, 462, 26),
];

const YARD: Part[] = [
  {
    d: "M430 760C480 700 560 616 700 584C800 566 900 562 1000 566C1124 572 1284 586 1440 592C1500 594 1560 592 1600 590V760Z",
    ln: "M430 760C480 700 560 616 700 584C800 566 900 562 1000 566C1124 572 1284 586 1440 592C1500 594 1560 592 1600 590",
    f: C.yard,
    w: 1.5,
  },
];

/* Scene 1: the plot, the homestead, the old acacia. */

const ACACIA: Part[] = (
  [
  {
    d: "M-4 0C-3-22-6-44-16-66L-11-68C-4-54-1-44 0-38C2-48 8-60 18-70L22-66C12-54 5-30 4 0Z",
    f: C.bark,
    w: 1.4,
  },
  { d: "M-14-64C-26-72-40-76-56-78M18-68C32-74 48-76 64-77M0-40C0-58 2-70 4-80", w: 1.2 },
  {
    d: "M-58-96C-48-108-16-114 6-114C34-114 60-108 66-98C68-93 62-91 56-91H-52C-60-91-61-93-58-96Z",
    f: C.canopy,
    w: 1.5,
  },
  {
    d: "M-86-82C-76-93-40-97 0-97C42-97 78-93 88-82C90-77 84-75 76-75H-78C-88-75-90-77-86-82Z",
    f: C.canopyDeep,
    w: 1.5,
  },
  { d: "M-78-75H76C82-75 86-77 87-80C50-82-40-82-87-80C-86-77-84-75-78-75Z", f: "#47703a", ln: false },
  ] as Part[]
).map((p) => ({ ...p, t: "translate(240 446)" }));

const TUKUL: Part[] = ([
  { d: "M110 474m-38 0a38 5 0 1 0 76 0a38 5 0 1 0-76 0", f: C.shadow, ln: false },
  { d: "M84 438V466C96 474 124 474 136 466V438Z", f: C.mud, w: 1.6 },
  { d: "M120 438V471.6C128 470.6 133 468.6 136 466V438Z", f: C.mudDeep, ln: false },
  { d: "M103 471.4V453C103 446 115 446 115 453V471.6", f: "#3a2d24", w: 1.4 },
  { d: "M70 444C84 428 100 408 110 392C120 408 136 428 150 444C136 451 84 451 70 444Z", f: C.thatch, w: 1.6 },
  { d: "M110 392C120 408 136 428 150 444C142 448 128 449.6 117 450C117 430 114 410 110 392Z", f: C.thatchDeep, ln: false },
  { d: "M110 397C104 414 96 430 86 445M110 397C108 416 106 432 103 449M110 397C114 416 118 432 121 449M110 397C118 414 127 430 137 447", w: 1 },
  { d: "M110 392V381", w: 1.6 },
] as Part[]).map((p) => ({ ...p, t: "translate(0 -20)" }));

const PLOT: Part[] = [
  { d: band(0, 1), f: C.soil, w: 1.8 },
  {
    d: "M206 566C222 556 262 558 276 568C286 578 266 588 240 588C216 588 194 578 206 566Z",
    f: C.eroded,
    ln: false,
  },
  {
    d: "M360 516C376 508 410 510 420 520C426 530 404 536 384 534C364 532 350 524 360 516Z",
    f: C.eroded,
    ln: false,
  },
  { d: "M92 610C112 600 152 602 162 612C168 622 144 628 122 626C100 624 82 620 92 610Z", f: C.eroded, ln: false },
  // Furrows along the contour.
  ...[0.2, 0.4, 0.6, 0.8].map((t) => ({ d: rowD(row(t)), w: 1.2 })),
];

/** Bare soil's cracks: they fade as the plot is restored. */
export const GULLIES =
  "M232 492C238 514 228 536 240 562C246 578 240 598 252 622M240 560C252 566 264 564 274 574M402 478C396 502 406 526 398 552C394 570 402 588 396 608M132 534C138 552 130 572 142 596M140 584C150 588 158 588 166 594";

/* The restored plot, laid over the bare soil. */
export const RESTORED = {
  base: band(0, 1),
  strips: [band(0, 0.2), band(0.4, 0.6), band(0.8, 1)],
  crops: [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => rowD(row(t))),
};

type Placed = { x: number; y: number; s: number; flip?: boolean };
const place = (t: number, u: number, s: number, flip?: boolean): Placed => {
  const [x, y] = onField(t, u);
  return { x: r1(x), y: r1(y), s, flip };
};

/** Bamboo planted along the contours, and indigenous trees between. */
export const GROVE = {
  bamboo: [
    place(0.14, 0.72, 0.5),
    place(0.18, 0.94, 0.54, true),
    place(0.44, 0.68, 0.6, true),
    place(0.48, 0.92, 0.64),
    place(0.76, 0.64, 0.7),
    place(0.8, 0.9, 0.76, true),
  ],
  trees: [
    { kind: "juniper" as const, ...place(0.16, 0.42, 0.6) },
    { kind: "cordia" as const, ...place(0.44, 0.34, 0.64) },
    { kind: "juniper" as const, ...place(0.5, 0.1, 0.66) },
    { kind: "juniper" as const, ...place(0.78, 0.34, 0.72) },
  ],
};

const JUNIPER: Part[] = [
  { d: "M-3-14L-4 0H4L3-14Z", f: C.bark, w: 1.4 },
  {
    d: "M0-112C5-98 10-86 13-74C18-64 22-50 23-38C24-24 18-14 6-12H-6C-18-14-24-24-23-38C-22-50-18-64-13-74C-10-86-5-98 0-112Z",
    f: C.juniper,
    w: 1.6,
  },
  {
    d: "M0-112C5-98 10-86 13-74C18-64 22-50 23-38C24-24 18-14 6-12H2C6-40 4-80 0-112Z",
    f: C.juniperDeep,
    ln: false,
  },
  { d: "M-15-70C-6-64 6-64 15-70M-21-44C-8-37 8-37 21-44", w: 1.1 },
];

const CORDIA: Part[] = [
  {
    d: "M-6 0C-5-18-6-30-15-46L-9-48C-4-38-1-34 1-30C3-38 9-46 15-52L20-48C12-38 7-24 6 0Z",
    f: C.bark,
    w: 1.4,
  },
  {
    d: "M-46-56C-64-60-66-86-48-94C-46-114-20-126 0-118C20-128 48-116 50-94C68-88 66-60 48-56C30-48-28-48-46-56Z",
    f: C.canopy,
    w: 1.6,
  },
  {
    d: "M-46-56C-58-59-63-70-61-80C-40-70 36-70 62-80C63-68 58-58 48-56C30-48-28-48-46-56Z",
    f: C.canopyDeep,
    ln: false,
  },
  { d: "M-24-108C-30-98-28-90-22-86M22-112C16-102 18-96 24-92", w: 1.1 },
];

/* Scene 2: the kiln yard. */

const pile: Part[] = (() => {
  const out: Part[] = [];
  const rows = [
    { y: 595, xs: [648, 666, 684, 702] },
    { y: 579, xs: [657, 675, 693] },
    { y: 563, xs: [666, 684] },
    { y: 547, xs: [675] },
  ];
  const circ = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  for (const rw of rows) {
    for (const x of rw.xs) {
      out.push({ d: circ(x, rw.y, 9), f: C.straw, w: 1.4 });
      out.push({ d: circ(x + 0.6, rw.y + 0.4, 4.6), f: C.strawCut, w: 1 });
    }
  }
  return out;
})();

const KILN: Part[] = [
  { d: "M770 607m-150 0a150 7 0 1 0 300 0a150 7 0 1 0-300 0", f: C.shadow, ln: false },
  // Residue: offcut culms lying behind the pile, then the pile of hollow ends.
  { d: "M626 600L716 552L722 558L632 606Z", f: C.strawDeep, w: 1.3 },
  ...pile,
  // Brick plinth: top, front, side.
  { d: "M722 560L740 548H896L878 560Z", f: C.brickLit, w: 1.6 },
  { d: "M722 560H878V604H722Z", f: C.brick, w: 1.6 },
  { d: "M878 560L896 548V592L878 604Z", f: C.brickDeep, w: 1.6 },
  { d: "M722 575H878M722 590H878M750 560V575M800 560V575M850 560V575M736 575V590M776 575V590M836 575V590M864 575V590", w: 1 },
  // The firing door.
  { d: "M782 604V588C782 576 818 576 818 588V604Z", f: C.char, w: 1.6 },
  // The retort drum and its lid.
  { d: "M747 450V552C766 560 852 560 871 552V450Z", f: C.steel, w: 1.8 },
  { d: "M757 452V555C762 556.6 768 557.6 775 558.4V452Z", f: C.steelLit, ln: false },
  { d: "M852 452V556.6C860 555.4 866 554 871 552V452Z", f: C.steelDeep, ln: false },
  { d: "M747 482C770 490 848 490 871 482M747 522C770 530 848 530 871 522", w: 1.2 },
  { d: "M747 450L801 421Q809 416 817 421L871 450A62 14 0 0 1 747 450Z", f: C.steelLit, w: 1.8 },
  { d: "M809 418L871 450A62 14 0 0 1 840 461.6Z", f: C.steel, ln: false },
  // The flue.
  { d: "M803 421V344H815V421Z", f: C.steelDeep, w: 1.6 },
  { d: "M797 344H821V335H797Z", f: C.char, w: 1.6 },
  // The gas loop: the drum's gas piped back down to fire the kiln.
  { d: "M871 466H904Q910 466 910 472V576Q910 582 904 582H893V574H898Q902 574 902 570V478Q902 474 898 474H871Z", f: C.steelLit, w: 1.4 },
  { d: "M898 466V474M902 520H910", w: 1.2 },
];

/** Char and sacks: they come out as the kiln runs. */
export const CHAR: Part[] = [
  { d: "M920 609m-60 0a60 6 0 1 0 120 0a60 6 0 1 0-120 0", f: C.shadow, ln: false },
  { d: "M918 608C928 586 946 566 966 562C986 558 1002 580 1014 608Z", f: C.char, w: 1.6 },
  { d: "M944 584L952 578L958 584L951 589ZM972 572L980 568L984 575L977 578ZM986 590L995 586L998 594L990 596ZM956 598L964 594L968 601L960 603Z", f: C.charLit, w: 1 },
  { d: "M1006 610C1000 594 1002 578 1008 570L1013 564H1025L1029 570C1037 578 1039 594 1034 610Z", f: C.sack, w: 1.5 },
  { d: "M1010 566C1015 569 1023 569 1028 566M1019 564V558", w: 1.2 },
  { d: "M1038 612C1034 598 1036 586 1041 579L1045 574H1055L1059 579C1065 586 1067 598 1063 612Z", f: C.sack, w: 1.5 },
  { d: "M1042 576C1046 579 1054 579 1058 576", w: 1.2 },
];

export const FLAME = {
  outer: "M790 604C788 597 793 592 795 586C798 592 801 590 803 584C807 591 812 596 809 604Z",
  inner: "M795 604C794 599 798 596 799 592C802 597 805 599 804 604Z",
  colors: [C.flame, C.flameCore] as const,
};

/* Scene 3: the plant. */

const panel = (() => {
  // The roof plane runs from the eave (1110, 493) up the slope (37, -64).
  const at = (u: number, v: number): Pt => [1110 + 320 * u + 37 * v, 493 - 64 * v];
  const u0 = 0.05;
  const u1 = 0.95;
  const v0 = 0.14;
  const v1 = 0.86;
  const outline = `M${P(at(u0, v0))}L${P(at(u1, v0))}L${P(at(u1, v1))}L${P(at(u0, v1))}Z`;
  let grid = "";
  for (let k = 1; k < 8; k++) {
    const u = u0 + ((u1 - u0) * k) / 8;
    grid += `M${P(at(u, v0))}L${P(at(u, v1))}`;
  }
  grid += `M${P(at(u0, (v0 + v1) / 2))}L${P(at(u1, (v0 + v1) / 2))}`;
  return { outline, grid };
})();
export const SOLAR = panel;

const culmsLeaning: Part[] = [0, 1, 2, 3, 4].map((i) => {
  const b: Bez = [1128 + i * 8, 612, 1132 + i * 8, 580, 1138 + i * 9, 540, 1146 + i * 10, 500 + (i % 2) * 6];
  return { d: tube(b, 6, 4.6, 6), f: i % 2 ? C.strawDeep : C.straw, w: 1.3 };
});
const culmNodes: Part = {
  d: [0, 1, 2, 3, 4]
    .map((i) => {
      const b: Bez = [1128 + i * 8, 612, 1132 + i * 8, 580, 1138 + i * 9, 540, 1146 + i * 10, 500 + (i % 2) * 6];
      return nodes(b, 6, 4.6, [0.22, 0.48, 0.74]);
    })
    .join(""),
  w: 1,
};

const PLANT: Part[] = [
  { d: "M1300 614m-196 0a196 7 0 1 0 392 0a196 7 0 1 0-392 0", f: C.shadow, ln: false },
  // Side wall and gable end.
  { d: "M1420 488L1486 464V588L1420 612Z", f: C.wallSide, w: 1.8 },
  { d: "M1420 488L1453 432L1486 464Z", f: C.gable, w: 1.6 },
  { d: "M1436 496L1470 484V520L1436 532Z", f: C.glass, w: 1.3 },
  // Front wall.
  { d: "M1120 488H1420V612H1120Z", f: C.wall, w: 1.8 },
  { d: "M1120 598H1222M1398 598H1420", w: 1 },
  // Roof, with its overhang over the gable.
  { d: "M1110 493L1147 429H1459L1430 493Z", f: C.roof, w: 1.8 },
  { d: "M1453 432L1459 429L1492 461L1486 464Z", f: C.roof, w: 1.5 },
  // The boiler flue: process residue fires the kilns.
  { d: "M1196 452V384H1207V452Z", f: C.steelDeep, w: 1.5 },
  { d: "M1191 384H1212V377H1191Z", f: C.char, w: 1.5 },
  // Clerestory.
  ...[0, 1, 2, 3, 4, 5].map((k) => ({ d: `M${1133 + k * 48} 503H${1167 + k * 48}V519H${1133 + k * 48}Z`, f: C.glass, w: 1.2 })),
  // Door, and the open bay with the press inside.
  { d: "M1186 612V566H1210V612", f: C.gable, w: 1.4 },
  { d: "M1222 612V534H1398V612Z", f: C.interior, w: 1.8 },
  { d: "M1258 600H1362V612H1258Z", f: C.steelDeep, w: 1.2 },
  { d: "M1262 558H1270V600H1262ZM1350 558H1358V600H1350Z", f: C.steelLit, w: 1.2 },
  { d: "M1254 544H1366V558H1254Z", f: C.steel, w: 1.3 },
  { d: "M1302 558H1318V570H1302Z", f: C.steelLit, w: 1.2 },
  ...culmsLeaning,
  culmNodes,
];

/** The press's top platen (it comes down before the board slides out). */
export const PLATEN = { d: "M1272 570H1348V578H1272Z", f: "#b3bdc9" };

/** The board stack outside, and the new board that lands on top. */
const STACK: Part[] = [
  { d: "M1500 636m-74 0a74 6 0 1 0 148 0a74 6 0 1 0-148 0", f: C.shadow, ln: false },
  { d: "M1440 622H1550V634H1440ZM1550 622L1562 616V628L1550 634Z", f: "#7d5c36", w: 1.3 },
  { d: "M1446 622V634M1492 622V634M1538 622V634", w: 1 },
  ...[0, 1, 2, 3, 4].map((k) => ({
    d: `M1440 ${592 + k * 6}H1550V${598 + k * 6}H1440ZM1550 ${592 + k * 6}L1562 ${586 + k * 6}V${592 + k * 6}L1550 ${598 + k * 6}Z`,
    f: k % 2 ? C.strawDeep : C.straw,
    w: 1.1,
  })),
];
export const BOARD: Part[] = [
  { d: "M1440 586H1550V592H1440Z", f: C.straw, w: 1.2 },
  { d: "M1440 586L1452 580H1562L1550 586Z", f: "#ecd39f", w: 1.2 },
  { d: "M1550 586L1562 580V586L1550 592Z", f: C.strawDeep, w: 1.2 },
];

/* The front: grass and the two culms that frame the view. */

const FRAME_CULMS: Culm[] = [
  { b: [-10, 772, -6, 520, 2, 260, 18, 60], w: [13, 9] },
  { b: [26, 772, 26, 560, 34, 330, 56, 60], w: [11, 8] },
];
const FRONT: Part[] = [
  {
    d: "M0 712C150 700 280 704 400 714C540 726 720 732 920 728C1120 724 1320 716 1600 720V760H0Z",
    ln: "M0 712C150 700 280 704 400 714C540 726 720 732 920 728C1120 724 1320 716 1600 720",
    f: C.grass,
    w: 1.5,
  },
  {
    d: "M184 722c-2-6-6-10-11-12M184 722c0-8-1-13-2-17M184 722c2-6 5-10 10-12M196 724c-2-6-6-10-11-12M196 724c0-8-1-13-2-17M196 724c2-6 5-10 10-12M330 714c-2-6-6-10-11-12M330 714c0-8-1-13-2-17M330 714c2-6 5-10 10-12M612 734c-2-6-6-10-11-12M612 734c0-8-1-13-2-17M612 734c2-6 5-10 10-12M624 736c-2-6-6-10-11-12M624 736c0-8-1-13-2-17M624 736c2-6 5-10 10-12M1060 728c-2-6-6-10-11-12M1060 728c0-8-1-13-2-17M1060 728c2-6 5-10 10-12M1222 724c-2-6-6-10-11-12M1222 724c0-8-1-13-2-17M1222 724c2-6 5-10 10-12M1236 726c-2-6-6-10-11-12M1236 726c0-8-1-13-2-17M1236 726c2-6 5-10 10-12M1484 722c-2-6-6-10-11-12M1484 722c0-8-1-13-2-17M1484 722c2-6 5-10 10-12M1496 724c-2-6-6-10-11-12M1496 724c0-8-1-13-2-17M1496 724c2-6 5-10 10-12M812 598c-2-6-6-10-11-12M812 598c0-8-1-13-2-17M812 598c2-6 5-10 10-12M1590 606c-2-6-6-10-11-12M1590 606c0-8-1-13-2-17M1590 606c2-6 5-10 10-12",
    w: 1.1,
  },
  ...FRAME_CULMS.map((c, i) => ({ d: tube(c.b, c.w[0], c.w[1], 12), f: i ? C.culmBack : C.culm, w: 1.6 })),
  { d: FRAME_CULMS.map((c) => nodes(c.b, c.w[0], c.w[1], [0.12, 0.3, 0.47, 0.63, 0.78, 0.92])).join(""), w: 1.2 },
  // Leaves from the framing culms, hanging into the top left corner.
  ...(() => {
    const back: string[] = [];
    const out: Part[] = [];
    const greens = [C.leaf2, C.leaf3, "#82b052"];
    FRAME_CULMS.forEach((c, ci) => {
      [0.6, 0.7, 0.79, 0.87, 0.94, 1].forEach((t, fi) => {
        const p = bez(c.b, t);
        const side = (fi + ci) % 2 ? 1 : -1;
        [-28, -8, 12, 32, 52].forEach((a, li) => {
          const d = leaf(p, side > 0 ? a : 180 - a, 46 - li * 2 + ((fi + li) % 3) * 3, 9.5);
          if ((li + fi) % 3 === 0) back.push(d);
          else out.push({ d, f: greens[(ci + fi + li) % 3], w: 1 });
        });
      });
    });
    return [{ d: back.join(""), f: C.leaf1, ln: false } as Part, ...out];
  })(),
];

/* The flows: material along the chain, and char back to the plot. */
export const FLOW = {
  forward: "M498 596C520 632 560 648 624 650C700 652 760 642 840 642C960 642 1040 652 1120 642C1180 634 1220 628 1244 620",
  forwardHead: "M1232 614L1246 619L1236 630",
  back: "M960 616C954 666 904 690 800 692C680 694 560 690 470 676C424 668 398 656 386 642",
  backHead: "M383 656L385 641L399 646",
};

/* Clouds drift a little as the reader scrolls. */
const CLOUDS: Part[] = [
  {
    d: "M168 166C160 166 158 156 168 153C170 140 190 136 200 146C208 130 236 130 244 144C252 136 270 138 272 150C290 148 300 158 292 166Z",
    f: C.cloud,
    w: 1.3,
    soft: true,
  },
  {
    d: "M1290 152C1280 152 1280 140 1292 138C1296 124 1318 122 1328 132C1338 116 1368 116 1376 132C1386 124 1408 128 1406 140C1428 138 1440 148 1430 152Z",
    f: C.cloud,
    w: 1.3,
    soft: true,
  },
  {
    d: "M726 170C718 170 720 160 730 159C734 148 752 146 760 154C768 144 790 146 792 158C806 156 812 166 804 170Z",
    f: C.cloud,
    w: 1.2,
    soft: true,
  },
];

/* Rendering ------------------------------------------------------------- */

function Layer({ parts, name, over }: { parts: Part[]; name: string; over?: React.ReactNode }) {
  return (
    <g data-layer={name}>
      <g className="ci-paper" fill="#fff">
        {parts.map((p, i) => (p.f && p.f !== C.shadow ? <path key={i} d={p.d} transform={p.t} /> : null))}
      </g>
      <g className="ci-fill" mask="url(#ci-wash)">
        {parts.map((p, i) => (p.f ? <path key={i} d={p.d} transform={p.t} fill={p.f} /> : null))}
      </g>
      {over}
      <g className="ci-lines">
        {parts.map((p, i) =>
          p.ln === false ? null : (
            <path
              key={i}
              d={p.ln ?? p.d}
              transform={p.t}
              pathLength={1}
              className={`ci-ln${p.soft ? " ci-ln--soft" : ""}`}
              strokeWidth={p.w}
            />
          ),
        )}
      </g>
    </g>
  );
}

/** Parts that appear whole (they grow, or slide), coloured from the start. */
function Solid({ parts }: { parts: Part[] }) {
  return (
    <>
      {parts.map((p, i) => (p.f ? <path key={`f${i}`} d={p.d} transform={p.t} fill={p.f} /> : null))}
      <g className="ci-lines ci-lines--still">
        {parts.map((p, i) => (p.ln === false ? null : <path key={`l${i}`} d={p.ln ?? p.d} transform={p.t} strokeWidth={p.w} />))}
      </g>
    </>
  );
}

const SUN = { x: 1160, y: 150, r: 30 };

/** Smoke and steam: small clouds, the sky's own language, rising and growing. */
const PUFF = "M-18 6C-25 6-25-3-17-5C-16-13-6-15-1-9C3-17 15-16 17-7C25-7 27 4 19 6Z";
function Puffs({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const at = [
    [3, -12, 0.42],
    [12, -34, 0.66],
    [28, -62, 0.92],
  ];
  return (
    <>
      {at.map(([dx, dy, k], i) => (
        <g key={i} transform={`translate(${r1(x + dx * s)} ${r1(y + dy * s)})`}>
          <path
            d={PUFF}
            transform={`scale(${r1(k * s * 100) / 100})`}
            fill={C.smoke}
            stroke={C.night}
            strokeOpacity={0.4}
            strokeWidth={1.2 / (k * s)}
            strokeLinejoin="round"
          />
        </g>
      ))}
    </>
  );
}

export function ChainArt({ title, desc }: { title: string; desc: string }) {
  const things = [
    ...GROVE.trees.map((t) => ({ ...t, type: t.kind })),
    ...GROVE.bamboo.map((b) => ({ ...b, type: "bamboo" as const })),
  ].sort((a, b) => a.y - b.y);

  return (
    <svg
      className="ci-art"
      viewBox={`0 ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      role="img"
      aria-labelledby="ci-title ci-desc"
      preserveAspectRatio="xMidYMid meet"
    >
      <title id="ci-title">{title}</title>
      <desc id="ci-desc">{desc}</desc>
      <defs>
        <linearGradient id="ci-dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe7f1" />
          <stop offset="0.62" stopColor="#f8e4cc" />
          <stop offset="1" stopColor="#fbe9d4" />
        </linearGradient>
        <linearGradient id="ci-day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe0f5" />
          <stop offset="0.65" stopColor="#e4f2fb" />
          <stop offset="1" stopColor="#f4f9fd" />
        </linearGradient>
        {/* The colour front: solid behind, a soft edge ahead. */}
        <linearGradient id="ci-wash-g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.87" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="ci-wash" maskUnits="userSpaceOnUse" x="-40" y="-40" width="1680" height="840">
          <rect className="ci-wash" x="0" y="-40" width="1840" height="840" fill="url(#ci-wash-g)" />
        </mask>
        <clipPath id="ci-solar-clip">
          <path d={SOLAR.outline} />
        </clipPath>
        <clipPath id="ci-fwd-clip">
          <rect className="ci-fwd-r" x="0" y={VIEW.y} width={VIEW.w} height={VIEW.h} />
        </clipPath>
        <clipPath id="ci-back-clip">
          <rect className="ci-back-r" x="0" y={VIEW.y} width={VIEW.w} height={VIEW.h} />
        </clipPath>
        <clipPath id="ci-frame-clip">
          <rect y={VIEW.y} width={VIEW.w} height={VIEW.h} />
        </clipPath>
        <g id="ci-clump">
          {CLUMP.culms
            .filter((c) => c.back)
            .map((c, i) => (
              <path key={`b${i}`} d={c.d} fill={c.f} stroke={C.night} strokeWidth={1.2} strokeLinejoin="round" />
            ))}
          <path d={CLUMP.back} fill={C.leaf1} />
          {CLUMP.culms
            .filter((c) => !c.back)
            .map((c, i) => (
              <path key={`c${i}`} d={c.d} fill={c.f} stroke={C.night} strokeWidth={1.3} strokeLinejoin="round" />
            ))}
          <path d={CLUMP.culms.map((c) => c.n).join("")} fill="none" stroke={C.night} strokeWidth={1} strokeLinecap="round" />
          {CLUMP.front.map((l, i) => (
            <path key={`l${i}`} d={l.d} fill={l.f} stroke={C.night} strokeWidth={0.55} strokeLinejoin="round" />
          ))}
        </g>
        <g id="ci-juniper">
          <Solid parts={JUNIPER} />
        </g>
        <g id="ci-cordia">
          <Solid parts={CORDIA} />
        </g>
      </defs>

      <g clipPath="url(#ci-frame-clip)">
        {/* Sky: dawn, then day. */}
        <rect y={VIEW.y} width={VIEW.w} height={VIEW.h} fill="#fff" />
        <g mask="url(#ci-wash)">
          <rect y={VIEW.y} width={VIEW.w} height={VIEW.h} fill="url(#ci-dawn)" />
          <rect className="ci-day" y={VIEW.y} width={VIEW.w} height={VIEW.h} fill="url(#ci-day)" />
          <g className="ci-sun">
            <circle cx={SUN.x} cy={SUN.y} r={SUN.r + 16} fill="#fff6e0" opacity="0.55" />
            <circle cx={SUN.x} cy={SUN.y} r={SUN.r} fill="#f8d389" />
          </g>
        </g>
        <g className="ci-clouds">
          <Layer parts={CLOUDS} name="clouds" />
        </g>
        <Layer parts={RIDGES} name="ridges" />
        <Layer parts={HILL} name="hill" />
        <Layer parts={YARD} name="yard" />

        {/* Scene 1 */}
        <g className="ci-s1">
          <Layer parts={[...ACACIA, ...TUKUL]} name="home" />
          <Layer
            parts={PLOT}
            name="plot"
            over={
              <g className="ci-restore" mask="url(#ci-wash)">
                <path d={RESTORED.base} fill={C.green} />
                {RESTORED.strips.map((d, i) => (
                  <path key={i} d={d} fill={C.greenStrip} />
                ))}
                {RESTORED.crops.map((d, i) => (
                  <path key={i} d={d} fill="none" stroke={C.crop} strokeWidth={4} strokeDasharray="7 6" />
                ))}
              </g>
            }
          />
          <path className="ci-ln ci-gully" d={GULLIES} pathLength={1} opacity="0" fill="none" stroke={C.night} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
          {things.map((th, i) => (
            <g key={i} className={th.type === "bamboo" ? "ci-grow ci-bamboo" : "ci-grow ci-tree"} transform={`translate(${th.x} ${th.y})`}>
              <use href={th.type === "bamboo" ? "#ci-clump" : `#ci-${th.type}`} transform={`scale(${th.flip ? -th.s : th.s} ${th.s})`} />
            </g>
          ))}
        </g>

        {/* Scene 2 */}
        <g className="ci-s2">
          <Layer parts={KILN} name="kiln" />
          <g className="ci-flame">
            <path d={FLAME.outer} fill={FLAME.colors[0]} />
            <path d={FLAME.inner} fill={FLAME.colors[1]} />
          </g>
          <g className="ci-smoke">
            <Puffs x={809} y={334} s={1.15} />
          </g>
          <g className="ci-char">
            <Solid parts={CHAR} />
          </g>
        </g>

        {/* Scene 3 */}
        <g className="ci-s3">
          <Layer parts={PLANT} name="plant" />
          <g className="ci-fill" mask="url(#ci-wash)">
            <path d={SOLAR.outline} fill={C.solar} />
            <path d={SOLAR.grid} fill="none" stroke={C.solarGrid} strokeWidth={1.1} />
            <g clipPath="url(#ci-solar-clip)">
              <path className="ci-glint" d="M1060 520L1100 400H1130L1090 520Z" fill="#fff" opacity="0.45" />
            </g>
          </g>
          <path className="ci-ln ci-solar-ln" d={SOLAR.outline} pathLength={1} fill="none" stroke={C.night} strokeWidth={1.4} />
          <g className="ci-platen">
            <Solid parts={[PLATEN]} />
          </g>
          <g className="ci-steam">
            <Puffs x={1201} y={376} s={0.9} />
          </g>
          <Layer parts={STACK} name="stack" />
          <g className="ci-board">
            <Solid parts={BOARD} />
          </g>
        </g>

        {/* The flows */}
        <g className="ci-flow" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g className="ci-flow-fwd" clipPath="url(#ci-fwd-clip)">
            <path d={FLOW.forward} stroke="#fff" strokeWidth={7} opacity="0.7" />
            <path className="ci-dots" d={FLOW.forward} stroke={C.solar} strokeWidth={3.6} strokeDasharray="0.1 11" />
            <path className="ci-head" d={FLOW.forwardHead} stroke={C.solar} strokeWidth={2.6} />
          </g>
          <g className="ci-flow-back" clipPath="url(#ci-back-clip)">
            <path d={FLOW.back} stroke="#fff" strokeWidth={7} opacity="0.6" />
            <path className="ci-dots" d={FLOW.back} stroke={C.char} strokeWidth={3.6} strokeDasharray="0.1 11" />
            <path className="ci-head" d={FLOW.backHead} stroke={C.char} strokeWidth={2.6} />
          </g>
        </g>

        <Layer parts={FRONT} name="front" />
      </g>
    </svg>
  );
}
