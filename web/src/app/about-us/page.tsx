import type { Metadata } from "next";
import { mission } from "@/content/about";
import { CtaBand } from "@/components/CtaBand";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutVision } from "@/components/about/AboutVision";
import { AboutEvolution } from "@/components/about/AboutEvolution";
import { AboutJourney } from "@/components/about/AboutJourney";
import { AboutLeadership } from "@/components/about/AboutLeadership";
import { AboutExperts } from "@/components/about/AboutExperts";
import { AboutAdvisors } from "@/components/about/AboutAdvisors";
import "@/components/about/about.css";

export const metadata: Metadata = {
  title: "About us",
  description: mission.title,
};

/**
 * About us. After the hero the page runs: the vision, read in by the
 * scroll over the land it describes; the evolution, carried sideways; the
 * people of the journey, an index of names with one photograph held beside
 * it; then the team as type (leadership, key experts, advisors), the
 * portraits small and kept to their column.
 */
export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutVision />
      <AboutEvolution />
      <AboutJourney />
      <AboutLeadership />
      <AboutExperts />
      <AboutAdvisors />
      <CtaBand />
    </>
  );
}
