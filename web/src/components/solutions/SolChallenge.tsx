import type { Img } from "@/content/media";
import { ArrowLink, Kicker, Pic } from "@/components/ui";
import { ScrollText } from "@/components/fx/ScrollText";
import { Slats } from "@/components/fx/Slats";

type Step = {
  problem: { title: string; text: string };
  solution: { title: string; extra?: string };
};

/**
 * The problem this solution answers, in the team's words from the approach,
 * set beside a photograph. The problem's title renders in as it scrolls up.
 */
export function SolChallenge({ step, photo }: { step: Step; photo: Img }) {
  return (
    <section aria-labelledby="challenge-title" className="band">
      <div className="wrap grid gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-12 lg:grid-cols-12">
        <div className="flex flex-col lg:col-span-5 lg:py-[clamp(0rem,3vw,3rem)]">
          <Kicker>The challenge</Kicker>
          <ScrollText id="challenge-title" mode="render" className="display sol-h2 mt-5 max-w-[17ch]">
            {step.problem.title}
          </ScrollText>
          <p className="prose-line mt-7 text-mute">{step.problem.text}</p>

          <div className="mt-10 border-t border-rule pt-7 lg:mt-auto">
            <p className="t-small text-mute">Our answer</p>
            <p className="t-h3 mt-2">{step.solution.title}</p>
            {step.solution.extra ? <p className="prose-line mt-3 text-mute">{step.solution.extra}</p> : null}
            <ArrowLink href="/our-approach" className="mt-5">
              See our approach
            </ArrowLink>
          </div>
        </div>

        <Slats className="aspect-[4/3] lg:col-span-6 lg:col-start-7 lg:aspect-square lg:self-center" axis="x" depth={6}>
          <Pic img={photo} sizes="(min-width: 1472px) 42rem, (min-width: 1024px) 46vw, 100vw" />
        </Slats>
      </div>
    </section>
  );
}
