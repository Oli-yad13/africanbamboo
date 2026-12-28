"use client";

import Link from "next/link";
import { useState } from "react";
import type { HubItem } from "@/content/insights";
import { ToConfirm } from "@/components/ui";

const TYPES = ["All", "Case study", "Learning", "Impact story", "Event"] as const;

function Title({ item }: { item: HubItem }) {
  return item.href ? (
    <Link href={item.href} className="link">
      {item.title}
    </Link>
  ) : (
    <>{item.title}</>
  );
}

/**
 * The case studies, learnings, stories and events: the featured one set
 * large, the rest as a numbered list that the pills filter by kind.
 */
export function HubWork({ featured, items }: { featured: HubItem; items: HubItem[] }) {
  const [type, setType] = useState<(typeof TYPES)[number]>("All");
  const shown = type === "All" ? items : items.filter((i) => i.type === type);
  return (
    <>
      <article className="ib-featured">
        <p className="ib-meta">
          <span className="ib-tag">{featured.type}</span>
          {featured.date ?? <ToConfirm />}
        </p>
        <h3 className="ib-featured-title">
          <Title item={featured} />
        </h3>
        <p className="ib-body">{featured.summary ?? <ToConfirm />}</p>
      </article>

      <div className="ib-filters" role="group" aria-label="Show a kind of item">
        {TYPES.map((t) => (
          <button key={t} type="button" className="ib-pill" aria-pressed={type === t} onClick={() => setType(t)}>
            {t}
          </button>
        ))}
      </div>

      <ol className="ib-list" key={type} aria-live="polite">
        {shown.map((item, i) => (
          <li key={item.title} className="ib-item" style={{ ["--i" as string]: i }}>
            <span className="ib-item-n" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <p className="ib-meta">
                <span className="ib-tag">{item.format && item.format !== item.type ? item.format : item.type}</span>
                {item.date ?? <ToConfirm />}
              </p>
              <h3 className="ib-item-title">
                <Title item={item} />
              </h3>
              <p className="ib-body">{item.summary ?? <ToConfirm />}</p>
            </div>
          </li>
        ))}
        {shown.length === 0 ? <li className="ib-body">Nothing of this kind yet.</li> : null}
      </ol>
    </>
  );
}
