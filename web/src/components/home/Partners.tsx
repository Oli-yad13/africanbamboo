import Image from "next/image";
import type { CSSProperties } from "react";
import { Reveal } from "@/components/fx/Reveal";
import { logoFor } from "@/content/media";
import { partnerGroups } from "@/content/site";
import "./partners.css";

/**
 * Logos are sized by their proportions so a tall seal and a long wordmark
 * carry about the same visual weight: height falls with the square root of
 * the aspect ratio (equal area), within limits.
 */
function logoHeight(w: number, h: number) {
  const ratio = w / h;
  return Math.min(3.1, Math.max(1.2, 2.9 / Math.sqrt(ratio) + 0.35));
}

function Logo({ name }: { name: string }) {
  const logo = logoFor(name);
  return logo ? (
    <Image
      src={logo.src}
      alt={name}
      width={logo.w}
      height={logo.h}
      sizes="14rem"
      className="w-auto max-w-[min(13rem,40vw)] object-contain"
      style={{ height: `calc(${logoHeight(logo.w, logo.h).toFixed(2)}rem * var(--logo-scale))` }}
    />
  ) : (
    <span className="font-display text-[calc(1.45rem*var(--logo-scale))] leading-none tracking-[-0.02em] whitespace-nowrap">
      {name}
    </span>
  );
}

/**
 * Everyone the team has worked with, a group to a line: each group under
 * its own heading, its logos running in one endless line (the lines turn
 * opposite ways in turn). A line pauses under the pointer; logos rest in
 * grey and take their own colours on hover. A short group is repeated so
 * its line is always full. Readers get each group once, as a plain list.
 */
export function Partners() {
  return (
    <section aria-labelledby="partners" className="band">
      <div className="wrap">
        <Reveal id="partners" className="display t-h2">
          We’ve worked with
        </Reveal>
      </div>

      <div className="mt-[clamp(3rem,6vw,5.5rem)]">
        {partnerGroups.map((g, gi) => {
          // Enough copies that one run is wider than any screen.
          const reps = Math.max(1, Math.ceil(10 / g.names.length));
          const run = Array.from({ length: reps }, () => g.names).flat();
          const secs = Math.max(26, run.length * 3.4);
          return (
            <div key={g.title} className="pl-group">
              <h3 className="wrap pl-head">
                <span>{g.title}</span>
                <span className="pl-count">{g.names.length}</span>
              </h3>
              <div className="pl-line" style={{ "--secs": `${secs}s` } as CSSProperties} data-dir={gi % 2 ? "right" : "left"}>
                <ul className="sr-only">
                  {g.names.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
                <div className="pl-track" aria-hidden="true">
                  {[0, 1].map((half) => (
                    <ul key={half} className="pl-run">
                      {run.map((name, i) => (
                        <li key={`${name}-${i}`} className="partner-logo">
                          <Logo name={name} />
                        </li>
                      ))}
                    </ul>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
