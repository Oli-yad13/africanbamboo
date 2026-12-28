import { approach } from "@/content/site";
import { Btn } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { ArtAgroforestry, ArtBiofertilizer, ArtManufacturing } from "./StepArt";

const art = [ArtAgroforestry, ArtBiofertilizer, ArtManufacturing];

/**
 * The three steps, each with a small ring drawing that draws itself in as
 * it comes into view and then keeps one quiet motion going.
 */
export function Approach() {
  return (
    <section aria-labelledby="approach" className="band">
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

        <ol className="mt-(--lead) grid gap-x-[clamp(2rem,4vw,4rem)] gap-y-16 md:grid-cols-3">
          {approach.steps.map((s, i) => {
            const Art = art[i];
            return (
              <li key={s.n} className="flex flex-col">
                <div className="flex justify-center md:justify-start">
                  {Art ? <Art label={`Illustration: ${s.title}`} /> : null}
                </div>
                <p className="mt-8 text-[0.875rem] text-mute tabular-nums">
                  <span className="sr-only">Step </span>
                  {s.n}
                </p>
                <h3 className="mt-2 text-[clamp(1.2rem,1.6vw,1.45rem)] leading-snug font-medium">{s.title}</h3>
                <p className="mt-3 max-w-[42ch] text-[0.98rem] leading-[1.6] text-mute">{s.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
