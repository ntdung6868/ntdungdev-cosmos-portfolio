import { PortfolioExperience } from "@/components/PortfolioExperience";
import { ClassicPortfolio } from "@/components/fallback/ClassicPortfolio";
import { getBlogPosts } from "@/lib/blog";
import { getProjects } from "@/lib/projects";
import { getRequestLocale } from "@/lib/locale";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Cosmos Portfolio",
  description: "Tri Dung Nguyen's interactive 3D cosmos portfolio for AI engineering, automation, web products, and builder-first projects.",
});

export default async function HomePage() {
  const locale = await getRequestLocale();
  const projects = getProjects();
  const blogPosts = getBlogPosts();

  return (
    <PortfolioExperience initialFocusId="identity-core">
      <ClassicPortfolio locale={locale} projects={projects} blogPosts={blogPosts} />
    </PortfolioExperience>
  );
}
