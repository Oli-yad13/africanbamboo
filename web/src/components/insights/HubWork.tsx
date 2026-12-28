"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { HubItem } from "@/content/insights";
import type { Img } from "@/content/media";
import { Pic, ToConfirm } from "@/components/ui";

const TYPES = ["All", "Case study", "Learning", "Impact story", "Event"] as const;
type Kind = (typeof TYPES)[number];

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
 * The case studies, learnings, stories and events, after Iceberg's
 * "Impact in action": a held panel on the left (what this is, the kinds
 * to filter by, and which entry is in view), and down the right a quiet
 * list of entries, each a title over its details with a photograph beside.
 * Entries rise in as they arrive.
 */
export function HubWork({ entries, label }: { entries: { item: HubItem; photo: Img }[]; label: string }) {
  const [kind, setKind] = useState<Kind>("All");
  const [on, setOn] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const shown = kind === "All" ? entries : entries.filter((e) => e.item.type === kind);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-entry]"));
    rows.forEach((r) => (r.dataset.entry = "armed"));
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.entry = "in";
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    rows.forEach((r) => io.observe(r));
    const pick = () => {
      const line = window.innerHeight * 0.5;
      let k = 0;
      rows.forEach((r, i) => {
        if (r.getBoundingClientRect().top < line) k = i;
      });
      setOn(k);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", pick);
    };
  }, [kind]);

  return (
    <div className="ib-work">
      <aside className="ib-panel">
        <div className="ib-panel-in">
          <p className="ib-label">{label}</p>
          <p className="ib-panel-count" aria-hidden="true">
            <span className="ib-panel-now">{String(Math.min(on + 1, shown.length)).padStart(2, "0")}</span>
            <span className="ib-panel-of">/ {String(shown.length).padStart(2, "0")}</span>
          </p>
          <div className="ib-filters" role="group" aria-label="Show a kind of entry">
            {TYPES.map((t) => {
              const n = t === "All" ? entries.length : entries.filter((e) => e.item.type === t).length;
              return (
                <button key={t} type="button" className="ib-filter" aria-pressed={kind === t} onClick={() => setKind(t)}>
                  <span>{t}</span>
                  <span className="ib-filter-n">{n}</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      <ol ref={listRef} key={kind} className="ib-list" aria-live="polite">
        {shown.map(({ item, photo }, i) => (
          <li key={item.title} data-entry className="ib-entry" style={{ "--i": i } as CSSProperties}>
            <div className="ib-entry-words">
              <h3 className="ib-entry-title">
                <Title item={item} />
              </h3>
              <p className="ib-entry-text">{item.summary ?? <ToConfirm />}</p>
              <dl className="ib-entry-meta">
                <div>
                  <dt className="sr-only">Kind</dt>
                  <dd className="ib-entry-kind">{item.format && item.format !== item.type ? item.format : item.type}</dd>
                </div>
                <div>
                  <dt className="sr-only">Date</dt>
                  <dd>{item.date ?? <ToConfirm />}</dd>
                </div>
              </dl>
            </div>
            <div className="ib-entry-photo">
              <Pic img={photo} sizes="(min-width: 1024px) 16vw, 36vw" />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
