import { approach } from "@/content/site";
import { Btn } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { StepArt } from "./StepArt";
import "./approach-rows.css";

const kinds = ["plant", "scatter", "board"] as const;

/**
 * The three pathways stacked down the page. Each row: a single-line drawing
 * in a ring with the pathway's name on the left (it stays in view while its
 * text passes on wide screens), and on the right the problem, then our
 * solution, along a rule that fills as the row is read.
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
                  <StepArt kind={kinds[i] ?? "plant"} label={`Line drawing for ${s.title}`} />
                  <p className="ar-name">
                    {s.n}. {s.title}
                  </p>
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
