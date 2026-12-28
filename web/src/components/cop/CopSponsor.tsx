"use client";

import { useState } from "react";
import type { Img } from "@/content/media";
import { Pic } from "@/components/ui";

type Reason = { tag: string; title: string; text: string };

/**
 * Why sponsor: one highland photograph behind three panels. The panel in
 * hand (pointer or keyboard) widens and clears to show the photograph and
 * its words; the others stay narrow under a navy veil.
 */
export function CopSponsor({ reasons, photo }: { reasons: Reason[]; photo: Img }) {
  const [on, setOn] = useState(0);
  return (
    <div className="cs">
      <div className="cs-photo" aria-hidden="true">
        <Pic img={photo} sizes="100vw" className="object-[50%_40%]" />
      </div>
      <ul className="cs-panels">
        {reasons.map((r, i) => (
          <li
            key={r.tag}
            className="cs-panel"
            data-on={on === i ? "" : undefined}
            tabIndex={0}
            onPointerEnter={() => setOn(i)}
            onFocus={() => setOn(i)}
            onClick={() => setOn(i)}
          >
            <p className="cs-tag">
              <span className="cs-n">{String(i + 1).padStart(2, "0")}</span>
              {r.tag}
            </p>
            <div className="cs-words">
              <h3 className="display cs-title">{r.title}</h3>
              <div className="cs-more">
                <p>{r.text}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
