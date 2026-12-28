"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import "./step-art.css";

/*
 * Three single-line drawings in a ring, one per approach step: a farmer
 * kneeling to plant a seedling; a woman scattering biochar from a basket,
 * a sprout coming up where it lands; a worker carrying a board past a
 * finished stack. When a ring comes into view it draws, then the figure
 * draws stroke by stroke as if by one pen, a faint wash settles inside,
 * and one small motion keeps going (leaves stir, biochar falls, the board
 * bobs with his stride). Reduced motion or no script: finished and still.
 */

type Stroke = { d: string; k?: string };

const ART: Record<"plant" | "scatter" | "board", Stroke[]> = {
  plant: [
    { d: "M38 152 C 70 150, 112 153, 166 151" },
    { d: "M84 77 C 96 69, 128 66, 142 72 C 136 79, 104 83, 84 77" },
    { d: "M101 75 C 100 62, 121 57, 125 71" },
    { d: "M123 78 C 126 82, 128 85, 124 88 C 122 91, 118 93, 114 92" },
    { d: "M103 79 C 101 85, 101 89, 104 92 C 92 97, 80 107, 76 119 C 74 125, 76 130, 81 132" },
    { d: "M81 132 C 73 135, 67 140, 65 146 C 60 146, 55 149, 58 152 L 97 152 C 104 152, 107 147, 104 141 C 100 134, 92 129, 84 127" },
    { d: "M114 93 C 117 101, 115 109, 109 115 C 105 119, 101 122, 99 127" },
    { d: "M110 97 C 118 107, 126 119, 130 131 C 131 136, 134 140, 137 141 C 141 142, 142 138, 139 136" },
    { d: "M138 152 C 137 141, 138 130, 140 119" },
    { d: "M139 130 C 133 124, 126 125, 123 127 C 129 131, 134 132, 139 130", k: "sa-leaf" },
    { d: "M140 122 C 145 114, 153 113, 156 115 C 152 121, 146 123, 140 122", k: "sa-leaf sa-leaf-b" },
    { d: "M140 119 C 139 113, 141 109, 144 107", k: "sa-leaf" },
  ],
  scatter: [
    { d: "M34 150 C 70 148, 120 151, 168 149" },
    { d: "M86 58 C 78 58, 74 66, 77 72 C 80 79, 90 80, 94 74 C 98 68, 95 59, 86 58" },
    { d: "M79 61 C 83 53, 94 53, 97 61 C 99 63, 101 61, 103 59" },
    { d: "M84 79 C 83 83, 82 86, 80 88 C 74 100, 72 116, 70 132 C 68 140, 66 146, 64 150" },
    { d: "M90 79 C 92 84, 94 87, 97 89 C 102 104, 104 120, 104 134 C 105 141, 107 146, 109 150" },
    { d: "M68 106 C 66 116, 70 124, 80 126 C 90 128, 96 122, 96 112 C 86 116, 76 115, 68 106" },
    { d: "M70 108 C 78 111, 88 111, 95 110" },
    { d: "M82 90 C 76 98, 72 104, 72 110" },
    { d: "M95 92 C 108 93, 120 90, 130 85 C 134 83, 138 82, 141 85 C 144 84, 147 87, 145 90" },
    { d: "M144 97 l0 .5", k: "sa-fall" },
    { d: "M151 104 l0 .5", k: "sa-fall sa-fall-b" },
    { d: "M146 112 l0 .5", k: "sa-fall sa-fall-c" },
    { d: "M155 118 l0 .5", k: "sa-fall" },
    { d: "M150 126 l0 .5", k: "sa-fall sa-fall-b" },
    { d: "M157 134 l0 .5", k: "sa-fall sa-fall-c" },
    { d: "M160 149 C 160 143, 160 138, 161 134" },
    { d: "M161 138 C 165 133, 170 133, 172 135 C 168 139, 164 140, 161 138", k: "sa-leaf" },
    { d: "M160 141 C 156 137, 151 137, 149 139 C 153 142, 157 143, 160 141", k: "sa-leaf sa-leaf-b" },
  ],
  board: [
    { d: "M34 152 C 70 150, 120 153, 168 151" },
    { d: "M46 85 L 154 105 L 152 111 L 44 91 Z", k: "sa-bob" },
    { d: "M104 66 C 97 66, 93 73, 95 79 C 97 86, 107 87, 110 81 C 113 75, 111 67, 104 66" },
    { d: "M95 71 C 98 64, 109 62, 113 70 L 120 71" },
    { d: "M101 86 C 101 89, 100 91, 98 93" },
    { d: "M98 93 C 94 105, 95 116, 98 126 C 103 128, 109 128, 113 126 C 116 116, 116 106, 112 95 C 108 93, 102 92, 98 93" },
    { d: "M112 97 C 119 99, 124 103, 127 108 C 129 110, 131 109, 130 106" },
    { d: "M99 126 C 95 136, 90 144, 86 150 L 79 151" },
    { d: "M105 128 C 102 136, 98 144, 94 150" },
    { d: "M107 128 C 110 136, 114 143, 117 150" },
    { d: "M113 126 C 117 135, 121 143, 124 150 L 131 151" },
    { d: "M134 132 L 168 132 L 168 137 L 134 137 Z" },
    { d: "M136 137 L 166 137 L 166 142 L 136 142 Z" },
    { d: "M134 142 L 168 142 L 168 147 L 134 147 Z" },
  ],
};

export function StepArt({ kind, label }: { kind: keyof typeof ART; label: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const clip = `sa-clip-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    el.dataset.sa = r.top < window.innerHeight * 0.85 && r.bottom > 0 ? "in" : "armed";
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.sa = "in";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const strokes = ART[kind];
  return (
    <svg ref={ref} viewBox="0 0 200 200" role="img" aria-label={label} className="sa">
      <defs>
        <clipPath id={clip}>
          <circle cx="100" cy="100" r="91" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <circle className="sa-wash" cx="100" cy="100" r="91" />
      </g>
      <circle className="sa-l sa-ring" pathLength={1} cx="100" cy="100" r="92" style={{ "--d": "0s" } as CSSProperties} />
      <g transform="translate(100 108) scale(1.14) translate(-100 -108)">
        {strokes.map((s, i) => (
          <path
            key={i}
            className={`sa-l ${s.k ?? ""}`}
            pathLength={1}
            d={s.d}
            style={{ "--d": `${0.55 + i * 0.16}s` } as CSSProperties}
          />
        ))}
      </g>
    </svg>
  );
}
