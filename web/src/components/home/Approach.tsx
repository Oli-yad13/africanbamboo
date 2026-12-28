import { approach } from "@/content/site";
import { Btn } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { ChainIllustration } from "@/components/approach/ChainIllustration";

/**
 * The three steps under one drawing of the value chain. As the reader goes
 * from step 1 to step 3 its scenes draw and colour in: the plot restored
 * with bamboo and trees, the biochar loop back to the soil, the board press.
 */
export function Approach() {
  return (
    <section aria-labelledby="approach" className="relative isolate overflow-x-clip band">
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
      </div>
      <ChainIllustration
        title="One value chain"
        desc="An illustrated highland landscape, read left to right. A degraded smallholder plot on the slope is restored with native highland bamboo and indigenous trees planted along the contours. Bamboo residue goes into a closed-loop biochar kiln, and the biochar goes back to the plot's soil. A low-carbon plant with solar panels on its roof presses bamboo into engineered boards, stacked outside."
        steps={approach.steps.map((s) => ({ n: s.n, title: s.title, text: s.text }))}
      />
    </section>
  );
}
