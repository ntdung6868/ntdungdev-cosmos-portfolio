import { SectionHeading } from "@/components/ui/SectionHeading";
import { projects } from "@/lib/projects";
import { fetchAllStats } from "@/lib/stats";
import { ProjectCard } from "./ProjectCard";

export async function Work() {
  const stats = await fetchAllStats(
    projects.map((p) => ({ repo: p.repo, npm: p.npm })),
  );

  return (
    <section id="work" data-module="work" className="px-6 py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="02 / work" title="Shipped systems" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} stats={stats[p.repo]} />
          ))}
        </div>
      </div>
    </section>
  );
}
