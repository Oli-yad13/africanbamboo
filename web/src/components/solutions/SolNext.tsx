import Link from "next/link";
import type { Solution } from "@/content/site";
import { Kicker, Pic } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { Slats } from "@/components/fx/Slats";
import { gallery } from "./gallery";

/**
 * The way on: the next solution as one large link with its own photograph
 * (never one shown on its page), then all three solutions as a quiet index.
 */
export function SolNext({ current, all }: { current: Solution; all: Solution[] }) {
  const next = all[(all.findIndex((s) => s.id === current.id) + 1) % all.length];
  return (
    <section aria-labelledby="next-title" className="wrap band">
      <Kicker>Next solution</Kicker>
      <Reveal id="next-title" className="display sol-h2 mt-5 max-w-[16ch]">
        Explore our other solutions.
      </Reveal>

      <Link
        href={`/solutions/${next.id}`}
        className="group mt-(--lead) grid gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-7 rounded-[var(--radius-photo)] lg:grid-cols-12"
      >
        <Slats className="aspect-[4/3] lg:col-span-7 lg:aspect-[16/10]" axis="x" depth={6}>
          <Pic
            img={gallery[next.id].card}
            sizes="(min-width: 1472px) 52rem, (min-width: 1024px) 56vw, 100vw"
            className="transition-[scale] duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.04]"
          />
        </Slats>
        <div className="flex flex-col lg:col-span-5 lg:py-2">
          <p className="kicker">{next.kicker}</p>
          <h3 className="display mt-4 max-w-[20ch] text-[clamp(1.7rem,2.6vw,2.6rem)] leading-[1.08] tracking-[-0.03em]">
            {next.title}
          </h3>
          <p className="prose-line mt-5 text-mute">{next.short}</p>
          <span className="btn btn-primary mt-8 self-start lg:mt-auto">
            Read about it
            <span aria-hidden="true" className="btn-arrow">
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8h9.5M8.5 3.8 12.7 8l-4.2 4.2" />
              </svg>
            </span>
          </span>
        </div>
      </Link>

      <nav aria-label="All solutions" className="mt-[clamp(3.5rem,7vw,6rem)] border-t border-rule">
        <ol className="grid sm:grid-cols-3">
          {all.map((s) => {
            const here = s.id === current.id;
            return (
              <li key={s.id} className="border-b border-rule sm:border-b-0">
                <Link
                  href={`/solutions/${s.id}`}
                  aria-current={here ? "page" : undefined}
                  className="sol-index group flex h-full flex-col gap-2 py-6 pr-6"
                >
                  <span className="t-small tabular-nums text-mute">{s.kicker}</span>
                  <span className="font-medium leading-snug">
                    <span className={here ? "" : "link"}>{s.title}</span>
                  </span>
                  {here ? <span className="t-small text-sky-deep">You are here</span> : null}
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </section>
  );
}
