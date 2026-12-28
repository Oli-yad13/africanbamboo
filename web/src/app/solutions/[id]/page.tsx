import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { approach, solutions, solutionById } from "@/content/site";
import { CtaBand } from "@/components/CtaBand";
import { gallery } from "@/components/solutions/gallery";
import { SolHero } from "@/components/solutions/SolHero";
import { SolChallenge } from "@/components/solutions/SolChallenge";
import { SolMechanisms } from "@/components/solutions/SolMechanisms";
import { SolProject } from "@/components/solutions/SolProject";
import { SolNext } from "@/components/solutions/SolNext";
import "@/components/solutions/sol.css";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return solutions.map((s) => ({ id: String(s.id) }));
}

const find = (id: string) => (/^[123]$/.test(id) ? solutionById(Number(id)) : undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const solution = find((await params).id);
  if (!solution) return {};
  return {
    title: solution.title,
    description: solution.lede,
    openGraph: { title: solution.title, description: solution.lede, images: [{ url: gallery[solution.id].hero[1].src }] },
  };
}

/**
 * A solution: the title and lede beside three photographs; the challenge it
 * answers (the approach's own words); its delivery mechanisms against a held,
 * changing photograph; the project where it is at work; the way on.
 */
export default async function SolutionPage({ params }: Props) {
  const solution = find((await params).id);
  if (!solution) notFound();
  const g = gallery[solution.id];
  const step = approach.steps[solution.id - 1];

  return (
    <>
      <SolHero solution={solution} photos={g.hero} />
      <SolChallenge step={step} photo={g.challenge} />
      <SolMechanisms mechanisms={solution.mechanisms} stack={g.stack} />
      <SolProject project={solution.project} aside={g.aside} />
      <SolNext current={solution} all={solutions} />
      <CtaBand />
    </>
  );
}
