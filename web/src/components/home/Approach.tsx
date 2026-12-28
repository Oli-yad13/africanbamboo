import { approach } from "@/content/site";
import { photos, sketches, type Img } from "@/content/media";
import { Btn, Pic } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { Uncover } from "@/components/fx/Uncover";
import { Sketch } from "@/components/fx/Sketch";
import { Rise } from "@/components/fx/Rise";
import { Stem } from "@/components/fx/Stem";

/* Each step with its photograph, and how much room the photograph takes. */
const staging: { img: Img; text: string; frame: string; sizes: string }[] = [
  {
    img: photos.highlandDusk,
    text: "lg:col-span-5",
    frame: "aspect-[3/2] lg:col-span-7",
    sizes: "(min-width: 1024px) 52vw, 100vw",
  },
  {
    img: photos.kilnFeeding,
    text: "lg:col-span-6",
    frame: "aspect-[4/5] sm:aspect-[4/3] lg:aspect-[4/5] lg:col-span-5 lg:col-start-8",
    sizes: "(min-width: 1024px) 36vw, 100vw",
  },
  {
    img: photos.fibreStrands,
    text: "lg:col-span-5",
    frame: "aspect-[16/10] lg:col-span-7",
    sizes: "(min-width: 1024px) 52vw, 100vw",
  },
];

/**
 * The three pathways as a standing culm: one stem down the left, a node
 * where each step begins. Steps read top to bottom, one hectare to one board.
 * The biochar kiln, drawn in pen, rides under the second step's words in
 * the ground its tall photograph leaves open (wide screens only; narrower, the
 * photograph follows the words directly).
 */
export function Approach() {
  return (
    <section aria-labelledby="approach" className="relative isolate overflow-hidden band">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal id="approach" className="display t-h2 lg:col-span-7">
            Our approach
          </Reveal>
          <div className="lg:col-span-5 lg:justify-self-end">
            <Btn href="/our-approach" variant="ghost">
              Learn more about our approach
            </Btn>
          </div>
        </div>

        <ol className="relative mt-(--lead)">
          {/* The stem: it grows down through the steps as you read. */}
          <Stem className="top-3 bottom-0 left-0" />
          {approach.steps.map((step, i) => {
            const s = staging[i];
            return (
              <li
                key={step.n}
                className={`relative grid gap-x-[clamp(1.5rem,4vw,4rem)] gap-y-8 pl-[clamp(2.25rem,5vw,4.5rem)] lg:grid-cols-12 lg:items-start ${
                  i ? "mt-[clamp(4rem,8vw,8rem)]" : ""
                }`}
              >
                <div className={`relative ${s.text} lg:sticky lg:top-[calc(var(--header-h)+2rem)]`}>
                  <Rise>
                  <p className="flex items-center gap-4 text-sky-deep">
                    <span
                      aria-hidden="true"
                      className="absolute top-[calc(clamp(3rem,5vw,4.75rem)/2)] right-[calc(100%+0.75rem)] flex w-[calc(clamp(2.25rem,5vw,4.5rem)-0.75rem)] -translate-y-1/2 items-center"
                    >
                      <span className="h-[1.5px] flex-1 bg-current" />
                      <span className="node" />
                    </span>
                    <span className="display text-[clamp(3rem,5vw,4.75rem)] leading-none text-night">
                      <span className="sr-only">Step </span>
                      {step.n}
                    </span>
                  </p>
                  <h3 className="t-h3 mt-6 text-[clamp(1.5rem,2.2vw,2rem)]">{step.title}</h3>
                  <p className="prose-line mt-4 text-mute">{step.text}</p>
                  </Rise>
                  {i === 1 ? (
                    <Sketch plate={sketches.biochar} className="mt-[clamp(2.5rem,4vw,3.5rem)] hidden w-[min(100%,28rem)] lg:block" />
                  ) : null}
                </div>
                <Uncover className={s.frame}>
                  <Pic img={s.img} sizes={s.sizes} />
                </Uncover>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
