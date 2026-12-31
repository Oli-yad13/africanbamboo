import { approach } from "@/content/site";
import { Btn } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { photos, type Img } from "@/content/media";
import { ApproachPhoto } from "./ApproachPhoto";
import "./approach-rows.css";

/**
 * Each pathway's photograph and its caption. None is shown elsewhere on the
 * home page (the hero has the canopy; the solution cards the consent vote,
 * the kiln group and the decking; the spotlight the grove, the biochar and
 * the factory; the closing band the ridges).
 */
const shots: { img: Img; caption: string }[] = [
  { img: { ...photos.seedlingSacks, pos: "50% 20%" }, caption: "Bamboo seedlings packed into sacks, ready to be planted out." },
  { img: photos.kilnFlames, caption: "Bamboo residue in a conical kiln, burning down to biochar." },
  { img: photos.claddingSwatches, caption: "Bamboo-fibre cladding panels with a brushed, grooved face." },
];

/**
 * The three pathways stacked down the page. Each row: a photograph with the
 * pathway's number and name on the left (it stays in view while its text
 * passes on wide screens), and on the right the problem, then our solution.
 */
export function Approach() {
  return (
    <section aria-labelledby="approach" className="band">
      <div className="wrap">
        <div className="mx-auto max-w-[52rem] text-center">
          <Reveal id="approach" className="display t-h2">
            Our approach
          </Reveal>
          <p className="mx-auto mt-6 max-w-[64ch] text-[1rem] leading-[1.65] text-mute">{approach.intro}</p>
        </div>

        <ol className="ar-list">
          {approach.steps.map((s, i) => (
            <li key={s.n} className="ar-row">
              <div className="ar-art">
                <div className="ar-art-in">
                  <ApproachPhoto img={shots[i].img} n={s.n} title={s.title} caption={shots[i].caption} />
                </div>
              </div>
              <div className="ar-text">
                <div>
                  <p className="ar-pill">Problem</p>
                  <h3 className="ar-title">{s.problem.title}</h3>
                  <p className="ar-body">{s.problem.text}</p>
                </div>
                <div className="mt-[clamp(2.5rem,5vw,4rem)]">
                  <p className="ar-pill ar-pill-sol">Solution</p>
                  <h3 className="ar-title">{s.solution.title}</h3>
                  <p className="ar-body">{s.text}</p>
                  {"extra" in s.solution && s.solution.extra ? <p className="ar-body ar-extra">{s.solution.extra}</p> : null}
                </div>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-[clamp(3rem,6vw,5rem)] flex justify-center">
          <Btn href="/our-approach" variant="ghost">
            Learn more about our approach
          </Btn>
        </div>
      </div>
    </section>
  );
}
