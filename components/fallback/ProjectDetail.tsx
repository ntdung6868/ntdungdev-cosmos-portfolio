import Link from "next/link";
import { Code2, ExternalLink, ShieldCheck } from "lucide-react";
import type { Locale } from "@/content/portfolio";
import type { ProjectContent } from "@/lib/projects";
import { t } from "@/lib/locale";

export function ProjectDetail({ project, locale }: { project: ProjectContent; locale: Locale }) {
  return (
    <article className="detail-page">
      <p className="eyebrow">
        {project.authorship === "personal"
          ? locale === "en" ? "Personal project" : "Dự án cá nhân"
          : locale === "en" ? "Contribution / active fork" : "Đóng góp / fork đang làm"}
      </p>
      <h2>{project.title}</h2>
      <p className="lead">{t(project.summary, locale)}</p>
      <div className="card-meta detail-meta">
        <span>{project.year}</span>
        <span>{project.role}</span>
        <span>{project.status}</span>
      </div>
      {project.authorship === "contribution" ? (
        <p className="authorship-note">
          <ShieldCheck aria-hidden="true" size={16} />
          {locale === "en"
            ? "Presented honestly as contribution work, not as an original personal product."
            : "Trình bày rõ là phần đóng góp, không phải sản phẩm cá nhân gốc."}
        </p>
      ) : null}
      <div className="tag-row">
        {project.tech.map((tech) => (
          <span key={tech}>{tech}</span>
        ))}
      </div>
      <div className="cta-row">
        {project.url ? (
          <a className="primary-action" href={project.url} target="_blank" rel="noreferrer">
            <ExternalLink aria-hidden="true" size={18} />
            Live
          </a>
        ) : null}
        {project.github ? (
          <a className="secondary-action" href={project.github} target="_blank" rel="noreferrer">
            <Code2 aria-hidden="true" size={18} />
            GitHub
          </a>
        ) : null}
        <Link className="secondary-action" href="/projects">
          {locale === "en" ? "All projects" : "Tất cả dự án"}
        </Link>
      </div>
      <div className="case-study-grid">
        <section>
          <p className="eyebrow">{locale === "en" ? "Impact" : "Tác động"}</p>
          <h3>{t(project.impact, locale)}</h3>
        </section>
        <section>
          <p className="eyebrow">{locale === "en" ? "Highlight" : "Điểm nổi bật"}</p>
          <h3>{t(project.highlight, locale)}</h3>
        </section>
        <section>
          <p className="eyebrow">{locale === "en" ? "Tech decisions" : "Quyết định kỹ thuật"}</p>
          <h3>{project.tech.slice(0, 4).join(" / ")}</h3>
        </section>
      </div>
      <div className="prose" dangerouslySetInnerHTML={{ __html: project.html }} />
    </article>
  );
}
