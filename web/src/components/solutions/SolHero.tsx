import type { Solution } from "@/content/site";
import { Pic } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import type { SolutionGallery } from "./gallery";
import { Drift } from "./Drift";

/**
 * The opening: the title and the team's lede set calmly side by side, then
 * three photographs of the work at different sizes, as on a contact sheet.
 * On load the frames open one after another; as the page scrolls they part.
 */
export function SolHero({ solution, photos }: { solution: Solution; photos: SolutionGallery["hero"] }) {
  const [tall, wide, small] = photos;
  return (
    <section aria-labelledby="solution-title" className="sol-hero">
      <div className="wrap pt-[calc(var(--header-h)+clamp(2.75rem,6.5vw,5.5rem))]">
        <p className="kicker intro-fade [--d:0.05s]">
          <span>Our solutions</span>
          <span aria-hidden="true" className="text-rule">
            /
          </span>
          <span className="text-night">{solution.kicker}</span>
        </p>

        <div className="mt-7 grid items-end gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-7 lg:grid-cols-12">
          <Reveal as="h1" id="solution-title" immediate className="display sol-title lg:col-span-7">
            {solution.title}
          </Reveal>
          <p className="intro-fade t-lede max-w-[46ch] text-mute [--d:0.55s] lg:col-span-5 lg:pb-1">{solution.lede}</p>
        </div>

        <div className="sol-trio mt-[clamp(2.75rem,5.5vw,5rem)]">
          <div className="sol-trio-tall">
            <div className="sol-open photo aspect-[4/5]" style={{ "--d": "0.35s" } as React.CSSProperties}>
              <Pic img={tall} priority sizes="(min-width: 1472px) 28rem, (min-width: 1024px) 31vw, 50vw" />
            </div>
          </div>
          <Drift by={70} className="sol-trio-wide">
            <div className="sol-open photo aspect-[4/3] lg:aspect-[16/11]" style={{ "--d": "0.5s" } as React.CSSProperties}>
              <Pic img={wide} priority sizes="(min-width: 1472px) 44rem, (min-width: 1024px) 48vw, 100vw" />
            </div>
          </Drift>
          <Drift by={150} className="sol-trio-small">
            <div className="sol-open photo aspect-[4/5] lg:aspect-[3/4]" style={{ "--d": "0.65s" } as React.CSSProperties}>
              <Pic img={small} sizes="(min-width: 1472px) 13rem, (min-width: 1024px) 15vw, 50vw" />
            </div>
          </Drift>
        </div>
      </div>
    </section>
  );
}
