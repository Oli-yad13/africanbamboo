import type { Metadata } from "next";
import Link from "next/link";
import { approach } from "@/content/site";
import { photos } from "@/content/media";
import { CtaBand } from "@/components/CtaBand";
import { Reveal } from "@/components/fx/Reveal";
import { ScrollText } from "@/components/fx/ScrollText";
import { Rise } from "@/components/fx/Rise";
import { Slats } from "@/components/fx/Slats";
import { Chain, type Pathway } from "@/components/approach/Chain";
import { Projects } from "@/components/approach/Projects";
import { ChainIllustration } from "@/components/approach/ChainIllustration";
import { Pic } from "@/components/ui";
import "@/components/approach/approach.css";

export const metadata: Metadata = {
  title: "Our approach",
  description: approach.intro,
};

/**
 * Each pathway's photographs, problem then solution. Never repeated on this
 * page: the projects below show the woman in the shawl, biochar and the
 * factory; the closing band shows the ridges; the highlands at dusk stand
 * beside the closing statement. Low-carbon manufacturing shows the
 * engineered boards in hand.
 */
const staging = [
  { problem: photos.sidamaFarmers, solution: photos.groveSlope },
  { problem: { ...photos.farmerCap, pos: "50% 28%" }, solution: { ...photos.kilnFeeding, pos: "50% 55%" } },
  { problem: photos.splitting, solution: photos.boardsHands },
];

const pathways: Pathway[] = approach.steps.map((step, i) => ({
  n: step.n,
  title: step.title,
  problem: { ...step.problem, photo: staging[i].problem },
  solution: {
    title: step.solution.title,
    text: step.text,
    extra: "extra" in step.solution ? step.solution.extra : undefined,
    photo: staging[i].solution,
  },
}));

const pad = (n: number) => String(n).padStart(2, "0");

const Arrow = ({ down }: { down?: boolean }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className={`size-4 ${down ? "rotate-90" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 8h9.5M8.5 3.8 12.7 8l-4.2 4.2" />
  </svg>
);

export default function OurApproachPage() {
  return (
    <>
      <div className="ap">
        {/* Intro: the title, the team's sentence, and the three pathways as a ruled index. */}
        <section aria-labelledby="approach-title" className="ap-hero">
          <div className="wrap pt-[calc(var(--header-h)+clamp(3rem,7vw,6.5rem))]">
            <div className="grid gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-8 lg:grid-cols-12 lg:items-end">
              <Reveal as="h1" id="approach-title" immediate className="display t-page lg:col-span-5">
                Our approach
              </Reveal>
              <p className="intro-fade t-lede text-pretty lg:col-span-6 lg:col-start-7" style={{ "--d": "0.5s" } as React.CSSProperties}>
                {approach.intro}
              </p>
            </div>
            <nav aria-label="The three pathways" className="mt-[clamp(3.5rem,7vw,6rem)]">
              <ol className="ap-index">
                {pathways.map((p, i) => (
                  <li key={p.n} className="intro-fade" style={{ "--d": `${0.7 + i * 0.1}s` } as React.CSSProperties}>
                    <Link href={`#pathway-${p.n}`} className="ap-index-cell group">
                      <span className="flex items-start justify-between gap-4">
                        <span className="ap-index-n" aria-hidden="true">
                          {pad(p.n)}
                        </span>
                        <span className="ap-index-go">
                          <Arrow down />
                        </span>
                      </span>
                      <span className="ap-index-t">{p.title}</span>
                      <span className="ap-index-pair">
                        <span>
                          <span className="ap-index-k">Problem</span>
                          {p.problem.title}
                        </span>
                        <span>
                          <span className="ap-index-k">Solution</span>
                          {p.solution.title}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </section>

        <ChainIllustration
          title="One value chain"
          desc="An illustrated highland landscape, read left to right. A degraded smallholder plot on the slope is restored with native highland bamboo and indigenous trees planted along the contours. Bamboo residue goes into a closed-loop biochar kiln, and the biochar goes back to the plot's soil. A low-carbon plant with solar panels on its roof presses bamboo into engineered boards, stacked outside."
          steps={pathways.map((p) => ({ n: p.n, title: p.title, solution: p.solution.title }))}
        />

        <Chain paths={pathways} />

        {/* How the three pathways join into one chain. */}
        <section data-header-dark aria-labelledby="chain-title" className="on-night band ap-close">
          <div className="wrap">
            <div className="grid gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-12 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <h2 id="chain-title" className="ap-tag">
                  One value chain
                </h2>
                <ScrollText as="p" mode="read" className="display t-statement mt-[clamp(1.5rem,3vw,2.5rem)]">
                  {approach.closing}
                </ScrollText>
              </div>
              <Slats className="aspect-[4/3] lg:col-span-4 lg:col-start-9" count={9}>
                <Pic img={photos.highlandDusk} sizes="(min-width: 1472px) 28rem, (min-width: 1024px) 30vw, 100vw" />
              </Slats>
            </div>
            <Rise as="ol" className="ap-links mt-(--lead)">
              {pathways.map((p) => (
                <li key={p.n}>
                  <Link href={`/solutions/${p.n}`} className="ap-link group">
                    <span className="ap-link-n" aria-hidden="true">
                      {pad(p.n)}
                    </span>
                    <span className="ap-link-t">{p.title}</span>
                    <span className="ap-link-go">
                      <span className="link">{`See Solution ${pad(p.n)}`}</span>
                      <span className="nudge">
                        <Arrow />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </Rise>
          </div>
        </section>

        <Projects />
      </div>
      <CtaBand read />
    </>
  );
}
