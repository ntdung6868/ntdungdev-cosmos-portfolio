import Link from "next/link";
import { ArrowLeft, Code2, ExternalLink, ShieldCheck } from "lucide-react";
import type { Locale } from "@/content/portfolio";
import type { ProjectContent } from "@/lib/projects";
import { t } from "@/lib/locale";

export function ProjectDetail({ project, locale }: { project: ProjectContent; locale: Locale }) {
  const authorshipLabel =
    project.authorship === "personal"
      ? locale === "en" ? "Personal project" : "Dự án cá nhân"
      : locale === "en" ? "Contribution / active fork" : "Đóng góp / fork đang làm";

  return (
    <article className="project-detail">
      <Link className="back-link" href="/projects">
        <ArrowLeft aria-hidden="true" size={16} />
        {locale === "en" ? "All projects" : "Tất cả dự án"}
      </Link>

      <header className="project-detail-hero">
        <div>
          <p className="eyebrow">{authorshipLabel}</p>
          <h1>{project.title}</h1>
          <p className="hero-lede">{t(project.summary, locale)}</p>
        </div>
        <div className="project-facts">
          <div>
            <span>{locale === "en" ? "Year" : "Năm"}</span>
            <strong>{project.year}</strong>
          </div>
          <div>
            <span>{locale === "en" ? "Role" : "Vai trò"}</span>
            <strong>{project.role}</strong>
          </div>
          <div>
            <span>{locale === "en" ? "Status" : "Trạng thái"}</span>
            <strong>{project.status}</strong>
          </div>
        </div>
      </header>

      {project.authorship === "contribution" ? (
        <p className="authorship-note">
          <ShieldCheck aria-hidden="true" size={17} />
          {locale === "en"
            ? "Presented honestly as contribution work, not as an original personal product."
            : "Trình bày rõ là phần đóng góp, không phải sản phẩm cá nhân gốc."}
        </p>
      ) : null}

      <div className="project-actions">
        {project.url ? (
          <a className="button-primary" href={project.url} target="_blank" rel="noreferrer">
            <ExternalLink aria-hidden="true" size={18} />
            Live
          </a>
        ) : null}
        {project.github ? (
          <a className="button-secondary" href={project.github} target="_blank" rel="noreferrer">
            <Code2 aria-hidden="true" size={18} />
            GitHub
          </a>
        ) : null}
      </div>

      <section className="case-study-grid" aria-label={locale === "en" ? "Case study summary" : "Tóm tắt case study"}>
        <div>
          <p className="eyebrow">{locale === "en" ? "Impact" : "Tác động"}</p>
          <h2>{t(project.impact, locale)}</h2>
        </div>
        <div>
          <p className="eyebrow">{locale === "en" ? "Highlight" : "Điểm nổi bật"}</p>
          <h2>{t(project.highlight, locale)}</h2>
        </div>
        <div>
          <p className="eyebrow">{locale === "en" ? "Technical shape" : "Hình dáng kỹ thuật"}</p>
          <h2>{project.tech.slice(0, 4).join(" / ")}</h2>
        </div>
      </section>

      <div className="tag-row">
        {project.tech.map((tech) => (
          <span key={tech}>{tech}</span>
        ))}
      </div>

      <div className="prose project-prose" dangerouslySetInnerHTML={{ __html: project.html }} />
    </article>
  );
}
