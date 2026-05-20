import { notFound } from "next/navigation";
import { PortfolioExperience } from "@/components/PortfolioExperience";
import { ProjectDetail } from "@/components/fallback/ProjectDetail";
import { getProject, getProjects } from "@/lib/projects";
import { getRequestLocale } from "@/lib/locale";
import { getNodeByRoute } from "@/lib/portfolio";
import { createMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  return createMetadata({
    title: project.title,
    description: project.summary.en,
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const locale = await getRequestLocale();
  const node = getNodeByRoute(`/projects/${project.slug}`);

  return (
    <PortfolioExperience initialFocusId={node?.id ?? "projects-hub"} isDeepLink>
      <ProjectDetail project={project} locale={locale} />
    </PortfolioExperience>
  );
}
