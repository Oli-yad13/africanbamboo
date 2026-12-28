import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Approach } from "@/components/home/Approach";
import { Solutions } from "@/components/home/Solutions";
import { Spotlight } from "@/components/home/Spotlight";
import { Partners } from "@/components/home/Partners";
import { CtaBand } from "@/components/CtaBand";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name}: nature-based economies in the Eastern Afromontane Arc` },
  description: site.description,
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Hero />
      <Approach />
      <Solutions />
      <Spotlight />
      <Partners />
      <CtaBand home read />
    </>
  );
}
