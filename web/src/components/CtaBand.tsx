import Image from "next/image";
import { cta } from "@/content/site";
import { photos } from "@/content/media";
import { Btn } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { ScrollText } from "@/components/fx/ScrollText";
import { Rise } from "@/components/fx/Rise";
import { Depth } from "@/components/fx/Depth";

/**
 * The closing invitation on every page: the clouds over the ridges, with
 * the question set large across them. With `read`, the scroll reads the
 * question in word by word.
 */
export function CtaBand({ home = false, read = false }: { home?: boolean; read?: boolean }) {
  return (
    <section aria-labelledby="cta" className="wrap pb-[clamp(1.25rem,2.5vw,2rem)]">
      <div className="on-night photo relative grid min-h-[clamp(26rem,48vw,38rem)] items-end overflow-hidden">
        <Depth amount={10}>
          <Image
            src={photos.ridgesClouds.src}
            alt=""
            fill
            sizes="(min-width: 1472px) 88rem, 100vw"
            className="object-cover opacity-70"
          />
        </Depth>
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgb(10_26_62/0.15)_0%,rgb(10_26_62/0.55)_55%,rgb(6_17_43/0.92)_100%)]" />
        <div className="relative grid gap-8 p-[clamp(1.5rem,4.5vw,4.5rem)] lg:grid-cols-12 lg:items-end">
          {read ? (
            <ScrollText id="cta" mode="read" className="display t-h2 max-w-[17ch] lg:col-span-8">
              {cta.title}
            </ScrollText>
          ) : (
            <Reveal id="cta" className="display t-h2 max-w-[17ch] lg:col-span-8">
              {cta.title}
            </Reveal>
          )}
          <Rise className="lg:col-span-4">
            <p className="max-w-[38ch] text-night-mute">{home ? cta.textHome : cta.text}</p>
            <div className="mt-6">
              <Btn href="/contact-us">{cta.action}</Btn>
            </div>
          </Rise>
        </div>
      </div>
    </section>
  );
}
