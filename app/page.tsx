import { PortfolioExperience } from "@/components/PortfolioExperience";
import { ClassicPortfolio } from "@/components/fallback/ClassicPortfolio";
import { getBlogPosts } from "@/lib/blog";
import { getProjects } from "@/lib/projects";
import { getRequestLocale } from "@/lib/locale";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Tri Dung Nguyen | Technical AI Engineer",
  description: "Tri Dung Nguyen builds AI automation, chatbots, developer tools, and practical web products that ship.",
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
