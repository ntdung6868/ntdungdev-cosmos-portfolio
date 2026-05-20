import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { PortfolioExperience } from "@/components/PortfolioExperience";
import { getProjects } from "@/lib/projects";
import { getRequestLocale, t } from "@/lib/locale";
import { getContributionNodes, getPersonalProjectNodes } from "@/lib/portfolio";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Projects",
  description: "Personal projects and honest open source contribution work by Tri Dung Nguyen.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const locale = await getRequestLocale();
  const projects = getProjects();
  const personalNodes = getPersonalProjectNodes();
  const contributionNodes = getContributionNodes();

  return (
    <PortfolioExperience initialFocusId="projects-hub" isDeepLink>
      <section className="detail-page">
        <p className="eyebrow">{locale === "en" ? "Builder orbit" : "Quỹ đạo builder"}</p>
        <h2>{locale === "en" ? "Projects" : "Dự án"}</h2>
        <p className="lead">
          {locale === "en"
            ? "Personal projects stay in the main orbit. Contributions and active forks stay in the outer belt."
            : "Dự án cá nhân nằm ở quỹ đạo chính. Đóng góp và fork đang làm nằm ở vành đai ngoài."}
        </p>

        <div className="project-grid">
          {personalNodes.map((node) => {
            const project = projects.find((item) => item.slug === node.slug);
            return (
              <Link className="project-card" key={node.id} href={node.route}>
                <span className="planet-dot" style={{ background: node.visual.primaryColor }} />
                <p className="eyebrow">{project?.year ?? "2026"} · {project?.tech.slice(0, 2).join(" / ")}</p>
                <h3>{t(node.label, locale)}</h3>
                <p>{t(node.summary, locale)}</p>
                <span className="card-link">
                  {locale === "en" ? "Open project" : "Mở dự án"}
                  <ArrowRight aria-hidden="true" size={16} />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="section-heading inner-heading">
          <p className="eyebrow">{locale === "en" ? "Outer asteroid belt" : "Vành đai tiểu hành tinh"}</p>
          <h3>{locale === "en" ? "Contributions & forks I actively work on" : "Đóng góp & fork mình đang làm"}</h3>
        </div>
        <div className="section-grid two-col">
          {contributionNodes.map((node) => (
            <Link className="feature-card contribution-card" key={node.id} href={node.route}>
              <ShieldCheck aria-hidden="true" size={20} />
              <h3>{t(node.label, locale)}</h3>
              <p>{t(node.summary, locale)}</p>
            </Link>
          ))}
        </div>
      </section>
    </PortfolioExperience>
  );
}
