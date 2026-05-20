import Link from "next/link";
import { ArrowRight, Rocket, ShieldCheck } from "lucide-react";
import type { CSSProperties } from "react";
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
  const personalProjects = projects.filter((project) => project.authorship === "personal");
  const contributionProjects = projects.filter((project) => project.authorship === "contribution");

  return (
    <PortfolioExperience initialFocusId="projects-hub" isDeepLink>
      <section className="page-shell">
        <header className="page-intro">
          <p className="eyebrow">{locale === "en" ? "Builder orbit" : "Quỹ đạo builder"}</p>
          <h1>{locale === "en" ? "Projects" : "Dự án"}</h1>
          <p className="hero-lede">
            {locale === "en"
              ? "Personal products live in the main orbit. Contribution and fork work stays clearly labeled in the outer belt."
              : "Sản phẩm cá nhân nằm ở quỹ đạo chính. Đóng góp và fork được ghi rõ ở vành đai ngoài."}
          </p>
        </header>

        <div className="section-heading editorial-heading">
          <p className="eyebrow">{locale === "en" ? "Personal projects" : "Dự án cá nhân"}</p>
          <h2>{locale === "en" ? "Owned products and tools." : "Sản phẩm và công cụ mình sở hữu."}</h2>
        </div>

        <div className="case-grid">
          {personalProjects.map((project, index) => {
            const node = personalNodes.find((item) => item.slug === project.slug);
            return (
              <Link
                className={`case-card tone-${project.visualTone}`}
                key={project.slug}
                href={`/projects/${project.slug}`}
                style={{ "--accent": node?.visual.primaryColor ?? "#22d3ee" } as CSSProperties}
              >
                <div className="case-number">{String(index + 1).padStart(2, "0")}</div>
                <div className="case-content">
                  <div className="case-meta">
                    <span>{project.year}</span>
                    <span>{project.status}</span>
                    <span>{project.role}</span>
                  </div>
                  <h3>{project.title}</h3>
                  <p>{t(project.summary, locale)}</p>
                  <p className="impact-line">{t(project.impact, locale)}</p>
                  <div className="tag-row compact">
                    {project.tech.slice(0, 5).map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                </div>
                <span className="card-link">
                  <Rocket aria-hidden="true" size={16} />
                  {locale === "en" ? "Open case" : "Mở case"}
                </span>
              </Link>
            );
          })}
        </div>

        <section className="contribution-section inner-section">
          <div className="section-heading">
            <p className="eyebrow">{locale === "en" ? "Outer asteroid belt" : "Vành đai tiểu hành tinh"}</p>
            <h2>{locale === "en" ? "Contributions & forks I actively work on" : "Đóng góp & fork mình đang làm"}</h2>
            <p>
              {locale === "en"
                ? "Honest authorship matters: these are contribution/fork entries, not original personal products."
                : "Minh bạch ownership rất quan trọng: đây là mục đóng góp/fork, không phải sản phẩm cá nhân gốc."}
            </p>
          </div>
          <div className="contribution-list">
            {contributionProjects.map((project) => {
              const node = contributionNodes.find((item) => item.slug === project.slug);
              return (
                <Link className="contribution-item" key={project.slug} href={`/projects/${project.slug}`}>
                  <ShieldCheck aria-hidden="true" size={19} />
                  <div>
                    <strong>{node ? t(node.label, locale) : project.title}</strong>
                    <span>{t(project.summary, locale)}</span>
                  </div>
                  <ArrowRight aria-hidden="true" size={16} />
                </Link>
              );
            })}
          </div>
        </section>
      </section>
    </PortfolioExperience>
  );
}
