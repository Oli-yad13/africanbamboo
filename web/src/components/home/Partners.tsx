import Image from "next/image";
import { Reveal } from "@/components/fx/Reveal";
import { Rise } from "@/components/fx/Rise";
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

/**
 * Everyone the team has worked with: a quiet wall of logos, grouped by kind,
 * with no boxes. Logos rest in grey and take their own colours on hover or
 * focus; each group's logos rise in as it scrolls into view. A partner
 * without a usable logo is set as its name.
 */
export function Partners() {
  return (
    <section aria-labelledby="partners" className="band">
      <div className="wrap">
        <Reveal id="partners" className="display t-h2">
          We’ve worked with
        </Reveal>

        <div className="mt-[clamp(3rem,6vw,5.5rem)]">
          {partnerGroups.map((g) => (
            <div
              key={g.title}
              className="grid gap-y-8 border-t border-rule py-[clamp(2.25rem,4vw,3.75rem)] lg:grid-cols-12 lg:gap-x-8"
            >
              <h3 className="t-small text-mute lg:col-span-3">
                {g.title}
                <span className="ml-2 tabular-nums text-mute/70">{g.names.length}</span>
              </h3>
              <Rise
                as="ul"
                className="flex flex-wrap items-center gap-x-[clamp(2.25rem,4.2vw,4.5rem)] gap-y-[clamp(1.75rem,3vw,2.75rem)] lg:col-span-9"
              >
                {g.names.map((name) => {
                  const logo = logoFor(name);
                  return (
                    <li key={name} className="partner-logo">
                      {logo ? (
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
                        <span className="font-display text-[calc(1.45rem*var(--logo-scale))] leading-none tracking-[-0.02em]">
                          {name}
                        </span>
                      )}
                    </li>
                  );
                })}
              </Rise>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
