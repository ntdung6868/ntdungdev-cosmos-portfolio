import { SectionHeading } from "@/components/ui/SectionHeading";
import { projects } from "@/lib/projects";
import { fetchAllStats } from "@/lib/stats";
import { getAllContent } from "@/lib/content";
import { ProjectCard } from "./ProjectCard";

export async function Work() {
  const stats = await fetchAllStats(
    projects.map((p) => ({ repo: p.repo, npm: p.npm })),
  );
  // Which projects have a written case study → their card links internally.
  // The rest link out (live/github) so they never hit a dead /work route.
  const caseStudies = new Set(getAllContent("work").map((e) => e.slug));

  return (
    <section id="work" data-module="work" className="px-6 py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="02 / work" title="Shipped systems" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard
              key={p.slug}
              project={p}
              stats={stats[p.repo]}
              hasCaseStudy={caseStudies.has(p.slug)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
