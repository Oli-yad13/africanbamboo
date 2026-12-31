import Image from "next/image";
import type { Metadata } from "next";
import { Kicker, ToConfirm } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";
import { Rise } from "@/components/fx/Rise";
import { ContactForm } from "@/components/contact/ContactForm";
import { Placeholders } from "@/components/contact/Placeholders";
import { contact } from "@/content/contact";
import { photos } from "@/content/media";
import { site } from "@/content/site";
import "@/components/contact/contact.css";

export const metadata: Metadata = {
  title: contact.meta.title,
  description: contact.meta.description,
};

/**
 * Contact: the invitation and a photograph of a woman in a white shawl among
 * highland bamboo, opening up on a soft halo of sky. Then what happens after
 * a message, as three nodes on one culm, and the form beside where we are.
 */
export default function ContactPage() {
  return (
    <>
      <section aria-labelledby="contact-title" className="ct-hero">
        <div className="wrap ct-hero-in">
          <header className="ct-words">
            <Kicker className="intro-fade [--d:0.1s]">{contact.kicker}</Kicker>
            <Reveal as="h1" id="contact-title" immediate className="display t-page mt-6 max-w-[13ch]">
              {contact.title}
            </Reveal>
            <p className="t-lede intro-fade prose-line mt-8 max-w-[38ch] text-mute" style={{ "--d": "0.7s" } as React.CSSProperties}>
              {contact.intro}
            </p>
          </header>
          <div className="ct-art">
            <div className="ct-splash" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            {/* A portrait cut from the full-size original at its own resolution and
                lightly sharpened; served as is, so it is not compressed a second time. */}
            <div className="photo ct-photo">
              <Image
                src="/photos/woman-shawl-tall.webp"
                alt={photos.womanShawl.alt}
                fill
                unoptimized
                preload
                fetchPriority="high"
                className="object-cover object-[50%_30%]"
              />
            </div>
          </div>
        </div>

        {/* What happens after a message: a real sequence, three nodes on one culm. */}
        <div className="wrap">
          <Rise as="ol" aria-label={contact.stepsLabel} className="ct-steps">
            {contact.steps.map((s, i) => (
              <li key={s}>
                <span className="ct-node" aria-hidden="true" />
                <span className="ct-step-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="ct-step-t">
                  <Placeholders text={s} />
                </span>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <section aria-label="Write to us" className="wrap band ct-write">
        <div className="ct-form">
          <ContactForm />
        </div>
        <aside className="ct-where">
          <p className="ct-where-label">Where we are</p>
          <ul className="ct-offices">
            {site.offices.map((o) => (
              <li key={o.name}>
                <span>{o.name}</span>
                {o.lines.map((l) => (
                  <span key={l}>{l}</span>
                ))}
                {!o.complete && (
                  <span className="mt-2">
                    <ToConfirm>street address to confirm</ToConfirm>
                  </span>
                )}
              </li>
            ))}
          </ul>
          <p className="ct-where-label mt-8">Email</p>
          <p className="mt-2">
            {site.email ? (
              <a className="link text-sky-deep" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            ) : (
              <ToConfirm>email to confirm</ToConfirm>
            )}
          </p>
        </aside>
      </section>
    </>
  );
}
