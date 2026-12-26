"use client";

import { useEffect, type ElementType } from "react";
import { useOnce } from "./useOnce";

/**
 * A heading whose lines rise out of a mask once, on enter, one line after
 * the next. The text is real text for readers and search; the masks are
 * presentational. Each word has its own mask; just before it plays, the
 * words are grouped by the line they fall on, so a line moves as one.
 * `immediate` plays once on load in pure CSS (page intros), so the first
 * paint never waits for script; there the words follow one another.
 */
export function Reveal({
  as: Tag = "h2",
  children,
  className = "",
  id,
  immediate,
}: {
  as?: ElementType;
  children: string;
  className?: string;
  id?: string;
  immediate?: boolean;
}) {
  const [ref, state] = useOnce<HTMLElement>();
  const words = children.split(/\s+/).filter(Boolean);
  // Until grouped (or if never grouped), word by word: even a long
  // statement is whole in a little over a second.
  const step = `${Math.min(80, Math.round(1100 / Math.max(1, words.length)))}ms`;

  useEffect(() => {
    const el = ref.current;
    if (!el || state !== "armed") return;
    const group = () => {
      let line = -1;
      let top = -Infinity;
      el.querySelectorAll<HTMLElement>(".reveal-line").forEach((w) => {
        if (w.offsetTop > top + 2) {
          line++;
          top = w.offsetTop;
        }
        w.style.setProperty("--i", String(line));
      });
      el.style.setProperty("--step", "120ms");
    };
    group();
    window.addEventListener("resize", group);
    return () => window.removeEventListener("resize", group);
  }, [ref, state]);

  return (
    <Tag
      ref={immediate ? undefined : ref}
      id={id}
      data-reveal={immediate ? "intro" : state}
      className={className}
      style={immediate ? undefined : ({ "--step": step } as React.CSSProperties)}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            <span className="reveal-line" style={{ "--i": i } as React.CSSProperties}>
              <span>{w}</span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}
