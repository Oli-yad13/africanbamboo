import type { Metadata } from "next";
import { photos, type Img } from "@/content/media";
import { featuredTitle, hub, items, pillar, press, type HubItem } from "@/content/insights";
import { CtaBand } from "@/components/CtaBand";
import { Kicker, ToConfirm } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { ScrollText } from "@/components/fx/ScrollText";
import { PressList } from "@/components/insights/PressList";
import { Circled } from "@/components/insights/Circled";
import { HubWork } from "@/components/insights/HubWork";
import { HubFan } from "@/components/insights/HubFan";
import { HubRings } from "@/components/insights/HubRings";
import "@/components/insights/insights.css";

export const metadata: Metadata = {
  title: "Knowledge hub",
  description: hub.intro,
};

/* A photograph from the work beside each entry (illustrative, until the
   entries have their own). None repeats on this page. */
const entryPhoto: Record<string, Img> = {
  "Sidama stakeholder meeting": photos.fpicVote,
  "Access to finance for smallholder farmers and biochar enterprises": photos.kilnTraining,
  "Green skills and jobs from the voluntary carbon market": photos.coopTraining,
  "Supporting Ethiopia's carbon regulation": photos.geotaggingPhones,
  "The carbon and industry nexus": photos.boardsTable,
  "Faces of Sidama | Restoring the Landscape": photos.seedlingSacks,
  "Faces of Sidama | Turning Residues into Livelihoods": photos.biochar,
};

/**
 * The knowledge hub: open, white and unhurried. The opening sits centred on
 * the hub's light sky; the story pillar reads in from shadow, its strands
 * as four open cards; the entries follow Iceberg's "Impact in action" (a
 * held panel, a quiet list with photographs); the press closes it.
 */
export default function InsightsPage() {
  const featured = items.find((i) => i.title === featuredTitle) ?? items[0];
  const ordered: HubItem[] = [featured, ...items.filter((i) => i !== featured)];
  const entries = ordered.map((item) => ({ item, photo: entryPhoto[item.title] ?? photos.highlandDusk }));

  return (
    <>
      <section aria-labelledby="hub-title" className="mist-still ib-hero">
        <div className="wrap ib-open">
          <div className="ib-open-words">
            <Kicker className="intro-fade [--d:0.1s]">{hub.kicker}</Kicker>
            <Reveal as="h1" id="hub-title" immediate className="display t-page ib-h1">
              {hub.title}
            </Reveal>
            <p className="t-lede intro-fade ib-lede [--d:0.9s]">{hub.intro}</p>
            <dl className="ib-stats intro-fade [--d:1.2s]">
              <div>
                <dt>Entries</dt>
                <dd>{items.length}</dd>
              </div>
              <div>
                <dt>Strands in the series</dt>
                <dd>{pillar.strands.length}</dd>
              </div>
              <div>
                <dt>Press features</dt>
                <dd>{press.items.length}</dd>
              </div>
            </dl>
          </div>
          <HubFan cards={entries.slice(0, 3)} />
        </div>
      </section>

      <section aria-labelledby="pillar-title" className="band">
        <div className="wrap ib-pillar">
          <div className="ib-pillar-words">
            <Kicker>{pillar.kicker}</Kicker>
            <ScrollText id="pillar-title" className="display t-h2 ib-pillar-title">
              {pillar.title}
            </ScrollText>
            <p className="t-lede ib-pillar-text">{pillar.text}</p>
            <p className="ib-action">
              <Circled>{pillar.action}</Circled>
              {pillar.firstStories ?? <ToConfirm />}
            </p>
          </div>
          <HubRings strands={pillar.strands} />
        </div>
      </section>

      <section aria-label="Case studies, learnings, stories and news" className="ib-work-band">
        <div className="wrap">
          <HubWork entries={entries} label="Case studies, learnings, stories and news" />
        </div>
      </section>

      <section aria-labelledby="press-title" className="band">
        <div className="wrap">
          <div className="ib-pillar-head">
            <Kicker>{press.kicker}</Kicker>
            <ScrollText id="press-title" className="display t-h2 ib-pillar-title">
              {press.title}
            </ScrollText>
          </div>
          <div className="ib-press">
            <PressList items={press.items} />
          </div>
        </div>
      </section>

      <CtaBand read />
    </>
  );
}
