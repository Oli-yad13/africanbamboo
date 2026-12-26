import { Btn } from "@/components/ui";
import { Reveal } from "@/components/fx/Reveal";

export default function NotFound() {
  return (
    <section className="mist-still">
      <div className="wrap flex min-h-[80svh] flex-col justify-end pt-40 pb-[var(--band)]">
        <p className="intro-fade t-small text-mute [--d:0.1s]">Page not found</p>
        <Reveal as="h1" immediate className="display t-page mt-4 max-w-[16ch]">
          This path doesn’t lead anywhere yet.
        </Reveal>
        <p className="intro-fade t-lede mt-6 max-w-[44ch] text-mute [--d:0.7s]">The page may have moved when the site was rebuilt.</p>
        <div className="intro-fade mt-10 self-start [--d:0.9s]">
          <Btn href="/">Back to the home page</Btn>
        </div>
      </div>
    </section>
  );
}
