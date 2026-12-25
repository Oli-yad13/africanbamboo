import Image from "next/image";
import { Reveal } from "@/components/fx/Reveal";
import { logoFor } from "@/content/media";
import { partnerGroups } from "@/content/site";

/**
 * Everyone the team has worked with, as a still grid grouped by kind.
 * Logos keep their own colours (they are recognised before they are read);
 * a partner without a usable logo is set as its name.
 */
export function Partners() {
  return (
    <section aria-labelledby="partners" className="band">
      <div className="wrap">
        <Reveal id="partners" className="display t-h2">
          We’ve worked with
        </Reveal>
        <div className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-[clamp(2.5rem,4.5vw,4rem)]">
          {partnerGroups.map((g) => (
            <div key={g.title}>
              <h3 className="kicker">{g.title}</h3>
              <ul className="mt-4 grid grid-cols-2 border-t border-l border-rule sm:grid-cols-3 lg:grid-cols-6">
                {g.names.map((name) => {
                  const logo = logoFor(name);
                  return (
                    <li key={name} className="grid aspect-[3/2] place-items-center border-r border-b border-rule p-[clamp(1rem,1.8vw,1.75rem)]">
                      {logo ? (
                        <Image
                          src={logo.src}
                          alt={name}
                          width={logo.w}
                          height={logo.h}
                          sizes="(min-width: 1024px) 12rem, 40vw"
                          className="h-auto max-h-[clamp(2.25rem,3.2vw,3.25rem)] w-auto max-w-full object-contain"
                        />
                      ) : (
                        <span className="font-display text-center text-[clamp(1.05rem,1.4vw,1.3rem)] leading-tight tracking-[-0.01em]">{name}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
