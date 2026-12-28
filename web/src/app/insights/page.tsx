import type { Metadata } from "next";
import { photos } from "@/content/media";
import { featuredTitle, hub, items, pillar, press } from "@/content/insights";
import { CtaBand } from "@/components/CtaBand";
import { Pic, ToConfirm } from "@/components/ui";
import { ScrollText } from "@/components/fx/ScrollText";
import { PressList } from "@/components/insights/PressList";
import { Circled } from "@/components/insights/Circled";
import { HubPane } from "@/components/insights/HubPane";
import { HubWork } from "@/components/insights/HubWork";
import "@/components/insights/insights.css";

export const metadata: Metadata = {
  title: "Knowledge hub",
  description: hub.intro,
};

/* One photograph a chapter: in the held column on wide screens, set at the
   head of its chapter on phones. */
const shots = [photos.bambooCanopy, photos.geotaggingPhones, photos.highlandDusk];

/**
 * The knowledge hub as an editorial in three chapters, after Iceberg's
 * project page: the column grid drawn on the page, a large chapter number
 * beside each title, text set to narrow columns, and a tall photograph
 * column that holds while the chapters pass. In this site's sky and navy,
 * with its own motion: titles fill in from shadow, photographs rise on one
 * clean edge, and the links are ringed by a pen.
 */
export default function InsightsPage() {
  const featured = items.find((i) => i.title === featuredTitle) ?? items[0];
  const rest = items.filter((i) => i !== featured);

  return (
    <>
      <div className="ib">
        <div className="ib-grid" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} />
          ))}
        </div>

        <div className="ib-cols">
          <div className="ib-main">
            {/* Opening. */}
            <section aria-labelledby="hub-title" className="ib-open">
              <p className="ib-label">{hub.kicker}</p>
              <h1 id="hub-title" className="ib-h1">
                {hub.title}
              </h1>
              <p className="ib-lede">{hub.intro}</p>
            </section>

            {/* 1: the story pillar. */}
            <section aria-labelledby="pillar-title" className="ib-ch" data-chapter>
              <div className="ib-ch-shot">
                <Pic img={shots[0]} sizes="100vw" />
              </div>
              <div className="ib-ch-head">
                <span className="ib-n" aria-hidden="true">
                  1
                </span>
                <div>
                  <p className="ib-label">{pillar.kicker}</p>
                  <ScrollText id="pillar-title" className="ib-h2">
                    {pillar.title}
                  </ScrollText>
                </div>
              </div>
              <div className="ib-ch-body">
                <p className="ib-body">{pillar.text}</p>
                <ol className="ib-strands">
                  {pillar.strands.map((s, i) => (
                    <li key={s}>
                      <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                      {s}
                    </li>
                  ))}
                </ol>
                <p className="ib-action">
                  <Circled>{pillar.action}</Circled>
                  {pillar.firstStories ?? <ToConfirm />}
                </p>
              </div>
            </section>

            {/* 2: the work. */}
            <section aria-labelledby="work-title" className="ib-ch" data-chapter>
              <div className="ib-ch-shot">
                <Pic img={shots[1]} sizes="100vw" />
              </div>
              <div className="ib-ch-head">
                <span className="ib-n" aria-hidden="true">
                  2
                </span>
                <div>
                  <p className="ib-label">Case studies, learnings, stories and news</p>
                  <ScrollText id="work-title" className="ib-h2">
                    From our work with farmers, cooperatives and partners.
                  </ScrollText>
                </div>
              </div>
              <div className="ib-ch-body">
                <HubWork featured={featured} items={rest} />
              </div>
            </section>

            {/* 3: press. */}
            <section aria-labelledby="press-title" className="ib-ch" data-chapter>
              <div className="ib-ch-shot">
                <Pic img={shots[2]} sizes="100vw" />
              </div>
              <div className="ib-ch-head">
                <span className="ib-n" aria-hidden="true">
                  3
                </span>
                <div>
                  <p className="ib-label">{press.kicker}</p>
                  <ScrollText id="press-title" className="ib-h2">
                    {press.title}
                  </ScrollText>
                </div>
              </div>
              <div className="ib-ch-body ib-press">
                <PressList items={press.items} />
              </div>
            </section>
          </div>

          <HubPane photos={shots} />
        </div>
      </div>

      <div className="ib-mark" aria-hidden="true">
        <span>Knowledge hub</span>
      </div>

      <CtaBand read />
    </>
  );
}
