import Image from "next/image";
import Link from "next/link";
import { footerGroups, site } from "@/content/site";
import { ToConfirm } from "@/components/ui";
import { Rise } from "@/components/fx/Rise";
import { FooterGrove } from "@/components/FooterGrove";
import "@/components/footer-grove.css";

/** Navy footer: the grove that spells the name, the line, the places, the four link groups, then the copyright line. */
export function Footer() {
  return (
    <footer data-header-dark className="on-night relative isolate mt-[clamp(1.25rem,2.5vw,2rem)] overflow-hidden">
      <FooterGrove />
      <div className="wrap grid gap-14 pt-[clamp(4.5rem,8vw,7.5rem)] lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <Image src="/brand/ab-logo-cropped-white.svg" alt="African Bamboo" width={418} height={132} className="h-12 w-auto" />
          <p className="display t-statement mt-10 max-w-[20ch]">{site.footerLine}</p>
          <address className="mt-10 grid gap-6 not-italic text-night-mute sm:grid-cols-2 lg:max-w-[30rem]">
            {site.offices.map((o) => (
              <span key={o.name} className="flex flex-col">
                <span className="text-paper">{o.name}</span>
                {o.lines.map((l) => (
                  <span key={l}>{l}</span>
                ))}
                {o.complete ? null : (
                  <span className="mt-1">
                    <ToConfirm>street address to confirm</ToConfirm>
                  </span>
                )}
              </span>
            ))}
            <span className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:col-span-2">
              {site.email ? (
                <a href={`mailto:${site.email}`} className="link text-paper">
                  {site.email}
                </a>
              ) : (
                <>
                  Email <ToConfirm />
                </>
              )}
            </span>
          </address>
        </div>

        <Rise as="nav" aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-7 lg:pt-3">
          {footerGroups.map((g) => (
            <div key={g.title}>
              <h2 className="t-small text-night-mute">{g.title}</h2>
              <ul className="mt-2 flex flex-col">
                {g.links.map((l) => {
                  const external = l.href.startsWith("http");
                  return (
                    <li key={l.href}>
                      {external ? (
                        <a href={l.href} target="_blank" rel="noopener noreferrer" className="block py-2.5 leading-snug transition-colors duration-300 hover:text-sky">
                          {l.label}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ) : (
                        <Link href={l.href} className="block py-2.5 leading-snug transition-colors duration-300 hover:text-sky">
                          {l.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </Rise>
      </div>

      <div className="mt-[clamp(4rem,8vw,7rem)] border-t border-night-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-6 text-[0.8125rem] text-night-mute">
          <p>© {new Date().getFullYear()} African Bamboo</p>
          <p>Eastern Afromontane Arc</p>
        </div>
      </div>
    </footer>
  );
}
