"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { experts, teamPhoto, widerTeam } from "@/content/about";
import { Pic } from "@/components/ui";
import { Monogram } from "./Monogram";
import "./about-team.css";

type Member = { name: string; role: string; bio?: string; group: string };

const WIDER = widerTeam.title;
const members: Member[] = [
  ...experts.groups.flatMap((g) => g.people.map((p) => ({ name: p.name, role: p.role, bio: p.bio, group: g.title }))),
  ...widerTeam.people.map((p) => ({ ...p, group: WIDER })),
];
const groups = ["All", ...experts.groups.map((g) => g.title), WIDER];

function Card({ m, i }: { m: Member; i: number }) {
  const [open, setOpen] = useState(false);
  const id = `tm-bio-${m.name.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <li className="about-tm-card" data-open={open} style={{ "--i": i } as CSSProperties}>
      <div className="about-tm-top">
        <Monogram name={m.name} className="about-tm-mono" />
        <span className="about-tm-group">{m.group}</span>
      </div>
      <h3 className="about-tm-name">{m.name}</h3>
      <p className="about-tm-role">{m.role}</p>
      {m.bio ? (
        <>
          <div id={id} className="about-tm-bio" hidden={!open}>
            <p>{m.bio}</p>
          </div>
          <button type="button" className="about-tm-more" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
            <span>{open ? "Close" : "Read bio"}</span>
            <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M8 3v10M3 8h10" />
            </svg>
          </button>
        </>
      ) : null}
    </li>
  );
}

/**
 * Key experts and the wider team as a wall of people: filter by team with
 * the pills, and open a card for its bio. When the team photograph arrives
 * (content/about.ts, teamPhoto) it leads the section.
 */
export function AboutExperts() {
  const [group, setGroup] = useState("All");
  const [run, setRun] = useState(0);
  const grid = useRef<HTMLUListElement>(null);
  const shown = group === "All" ? members : members.filter((m) => m.group === group);

  // Cards rise in when the grid first arrives, and again after each filter.
  useEffect(() => {
    const el = grid.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (run > 0) {
      el.dataset.tm = "in";
      return;
    }
    el.dataset.tm = "armed";
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.tm = "in";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [run]);

  return (
    <section id="experts" aria-labelledby="experts-title" className="about-xp">
      <div className="wrap">
        <div className="about-sect-head">
          <p className="about-label" aria-hidden="true">
            02
          </p>
          <h2 id="experts-title" className="about-sect-title display">
            {experts.title}
          </h2>
        </div>

        {teamPhoto ? (
          <figure className="about-tm-photo">
            <Pic img={teamPhoto} sizes="(min-width: 1472px) 88rem, 100vw" />
          </figure>
        ) : null}

        <div className="about-tm-filters" role="group" aria-label="Show a team">
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              className="about-tm-pill"
              aria-pressed={group === g}
              onClick={() => {
                setGroup(g);
                setRun((r) => r + 1);
              }}
            >
              {g}
              <span className="about-tm-count">{g === "All" ? members.length : members.filter((m) => m.group === g).length}</span>
            </button>
          ))}
        </div>

        <ul ref={grid} key={group} className="about-tm-grid" aria-live="polite">
          {shown.map((m, i) => (
            <Card key={m.name} m={m} i={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
