import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { Kicker, Pic, ToConfirm } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { ScrollText } from "@/components/fx/ScrollText";
import { PledgeForm } from "@/components/cop/PledgeForm";
import { CopHero } from "@/components/cop/CopHero";
import { CopJourney } from "@/components/cop/CopJourney";
import { CopSponsor } from "@/components/cop/CopSponsor";
import { CopDock } from "@/components/cop/CopDock";
import { cop } from "@/content/cop";
import { photos } from "@/content/media";
import "@/components/cop/cop.css";

export const metadata: Metadata = {
  title: cop.meta.title,
  description: cop.meta.description,
};

export default function CopPage() {
  const { hero, pavilion: pav, sponsor, pledge } = cop;
  /* The pavilion text, read as the journey: the hillside, then the stage. */
  const [grown, ...stage] = pav.text.split(". ");
  return (
    <>
      <CopHero kicker={hero.kicker} title={hero.title} intro={hero.intro} alt="A pen drawing of the Bamboo Cloud Pavilion: bamboo columns holding up a cloud of stacked slats, with people beneath" />

      {/* From the hillside to the stage: three stops that climb, drawn through with one line. */}
      <section aria-labelledby="pavilion" className="wrap band">
        <Kicker>{pav.kicker}</Kicker>
        <ScrollText id="pavilion" mode="read" className="display t-h2 mt-6 max-w-[18ch]">
          {pav.title}
        </ScrollText>
        <CopJourney
          stops={[
            {
              label: "The hillside",
              body: (
                <>
                  <div className="cj-photo">
                    <Pic img={photos.groveSlope} sizes="(min-width: 1024px) 28vw, 90vw" />
                  </div>
                  <p className="cj-text">{grown}.</p>
                </>
              ),
            },
            {
              label: "The beam",
              body: (
                <>
                  <div className="cj-photo">
                    <Pic img={photos.splitting} sizes="(min-width: 1024px) 28vw, 90vw" />
                  </div>
                  <p className="cj-text">Engineered bamboo and fabrication, from design development and engineering to logistics and installation.</p>
                </>
              ),
            },
            {
              label: "The stage",
              body: (
                <div className="cj-stage on-night">
                  <dl className="cj-facts">
                    {pav.facts.map((f) => (
                      <div key={f.label}>
                        <dd className="display cj-fact-v">{f.value}</dd>
                        <dt className="cj-fact-l">{f.label}</dt>
                      </div>
                    ))}
                  </dl>
                  <p className="cj-stage-text">{stage.join(". ")}</p>
                </div>
              ),
            },
          ]}
        />
      </section>

      {/* Why sponsor: a navy chapter, three panels over one photograph. */}
      <section data-header-dark aria-labelledby="why-sponsor" className="on-night band">
        <div className="wrap">
          <Kicker>{sponsor.kicker}</Kicker>
          <ScrollText id="why-sponsor" mode="read" className="display t-h2 mt-6 max-w-[16ch]">
            {sponsor.title}
          </ScrollText>
          <CopSponsor reasons={sponsor.reasons} photos={[photos.culmCut, photos.seedlingSacks, photos.highlandDusk]} />
        </div>
      </section>

      {/* Make a pledge: your organization's name set into a bamboo board as you type, beside the form. */}
      <section id="pledge-band" aria-labelledby="pledge" className="pb-band">
        <div className="wrap band">
          <PledgeForm
            intro={
              <>
                <Kicker>{pledge.kicker}</Kicker>
                <Reveal id="pledge" className="display t-h2 mt-6">
                  {pledge.title}
                </Reveal>
                <p className="prose-line mt-6 max-w-[44ch] text-mute">{pledge.text}</p>
                <p className="mt-4">
                  <ToConfirm>{pledge.amountsNote}</ToConfirm>
                </p>
              </>
            }
          />
        </div>
      </section>

      <CopDock />

      <div className="pt-[clamp(1.25rem,2.5vw,2rem)]">
        <CtaBand read />
      </div>
    </>
  );
}
