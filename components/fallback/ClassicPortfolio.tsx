import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Code2,
  Cpu,
  GitBranch,
  Mail,
  Rocket,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import type { CSSProperties } from "react";
import { experienceEntries } from "@/content/experience";
import { skillCategories } from "@/content/skills";
import { siteIdentity } from "@/content/portfolio";
import { getContributionNodes, getPersonalProjectNodes, getPrimarySectionNodes } from "@/lib/portfolio";
import { t } from "@/lib/locale";
import type { Locale } from "@/content/portfolio";
import type { BlogPostMeta } from "@/lib/blog";
import type { ProjectMeta } from "@/lib/projects";

export function ClassicPortfolio({
  locale,
  projects,
  blogPosts,
}: {
  locale: Locale;
  projects: ProjectMeta[];
  blogPosts: BlogPostMeta[];
}) {
  const personalNodes = getPersonalProjectNodes();
  const contributionNodes = getContributionNodes();
  const primarySections = getPrimarySectionNodes();
  const personalProjects = projects.filter((project) => project.authorship === "personal");
  const contributions = projects.filter((project) => project.authorship === "contribution");
  const featuredProjects = personalProjects.slice(0, 6);

  return (
    <div className="portfolio-home">
      <section className="home-hero" aria-labelledby="home-hero-title">
        <div className="hero-copy">
          <p className="eyebrow">{locale === "en" ? "Technical AI Engineer · Vietnam" : "Kỹ sư AI kỹ thuật · Việt Nam"}</p>
          <h1 id="home-hero-title">{siteIdentity.name}</h1>
          <p className="hero-lede">{t(siteIdentity.heroSubtitle, locale)}</p>
          <p className="signature-line">{t(siteIdentity.signature, locale)}</p>
          <div className="hero-actions">
            <Link className="button-primary" href="#featured-work">
              <Rocket aria-hidden="true" size={18} />
              {locale === "en" ? "View Work" : "Xem sản phẩm"}
            </Link>
            <Link className="button-secondary" href="/contact">
              <Mail aria-hidden="true" size={18} />
              {locale === "en" ? "Contact" : "Liên hệ"}
            </Link>
          </div>
        </div>

        <aside className="mission-column" aria-label={locale === "en" ? "Portfolio proof" : "Bằng chứng portfolio"}>
          <div className="mission-row">
            <span>{locale === "en" ? "Current mission" : "Nhiệm vụ hiện tại"}</span>
            <strong>{t(siteIdentity.role, locale)}</strong>
          </div>
          <div className="mission-row">
            <span>{locale === "en" ? "Builder stack" : "Stack builder"}</span>
            <strong>LLM · n8n · Next.js · Go · CLI</strong>
          </div>
          <div className="mission-row">
            <span>{locale === "en" ? "Proof over noise" : "Bằng chứng hơn lời nói"}</span>
            <strong>{locale === "en" ? "Live tools, public projects, honest credits" : "Tool thật, dự án thật, credit rõ ràng"}</strong>
          </div>
        </aside>
      </section>

      <section className="signal-strip" aria-label={locale === "en" ? "Portfolio signals" : "Tín hiệu portfolio"}>
        <div>
          <Cpu aria-hidden="true" size={20} />
          <span>{locale === "en" ? "Role" : "Vai trò"}</span>
          <strong>{locale === "en" ? "Technical AI Engineer" : "Kỹ sư AI kỹ thuật"}</strong>
        </div>
        <div>
          <Rocket aria-hidden="true" size={20} />
          <span>{locale === "en" ? "Personal products" : "Sản phẩm cá nhân"}</span>
          <strong>{personalNodes.length}</strong>
        </div>
        <div>
          <GitBranch aria-hidden="true" size={20} />
          <span>{locale === "en" ? "Contribution belt" : "Vành đai đóng góp"}</span>
          <strong>{contributionNodes.length}</strong>
        </div>
        <div>
          <Workflow aria-hidden="true" size={20} />
          <span>{locale === "en" ? "Operating mode" : "Cách làm việc"}</span>
          <strong>{locale === "en" ? "Build, automate, ship" : "Build, tự động hóa, ship"}</strong>
        </div>
      </section>

      <section className="section-band section-band-tight">
        <div className="section-heading">
          <p className="eyebrow">{locale === "en" ? "Cosmos map" : "Bản đồ cosmos"}</p>
          <h2>{locale === "en" ? "3D identity, readable portfolio." : "Có 3D identity, nhưng vẫn đọc như portfolio xịn."}</h2>
          <p>{locale === "en" ? "The space scene sets the mood; the content below makes the case." : "Không gian 3D tạo mood; nội dung bên dưới chứng minh năng lực."}</p>
        </div>
        <div className="route-grid">
          {primarySections.map((section) => (
            <Link className="route-tile" key={section.id} href={section.route}>
              <span style={{ background: section.visual.primaryColor }} />
              <strong>{t(section.label, locale)}</strong>
              <small>{t(section.summary, locale)}</small>
            </Link>
          ))}
        </div>
      </section>

      <section id="featured-work" className="section-band">
        <div className="section-heading editorial-heading">
          <p className="eyebrow">{locale === "en" ? "Selected work" : "Sản phẩm chọn lọc"}</p>
          <h2>{locale === "en" ? "Products, tools, and AI systems that actually shipped." : "Sản phẩm, công cụ và hệ thống AI đã ship thật."}</h2>
          <Link href="/projects">
            {locale === "en" ? "All projects" : "Tất cả dự án"}
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>

        <div className="case-grid">
          {featuredProjects.map((project, index) => {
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
                  {locale === "en" ? "View case" : "Xem case"}
                  <ArrowRight aria-hidden="true" size={16} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-band contribution-section">
        <div className="section-heading">
          <p className="eyebrow">{locale === "en" ? "Contribution belt" : "Vành đai đóng góp"}</p>
          <h2>{locale === "en" ? "Contributions and forks, labeled honestly." : "Đóng góp và fork, ghi rõ minh bạch."}</h2>
          <p>
            {locale === "en"
              ? "These are not marketed as original products. They are active contribution/fork work around AI coding infrastructure."
              : "Những mục này không được quảng bá như sản phẩm gốc của mình. Đây là phần đóng góp/fork quanh hạ tầng AI coding."}
          </p>
        </div>
        <div className="contribution-list">
          {contributions.map((project) => (
            <Link className="contribution-item" key={project.slug} href={`/projects/${project.slug}`}>
              <ShieldCheck aria-hidden="true" size={19} />
              <div>
                <strong>{project.title}</strong>
                <span>{t(project.summary, locale)}</span>
              </div>
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
          ))}
        </div>
      </section>

      <section className="section-band split-section">
        <div className="section-heading sticky-heading">
          <p className="eyebrow">{locale === "en" ? "Capabilities" : "Năng lực"}</p>
          <h2>{locale === "en" ? "AI engineer with product instincts." : "AI engineer có tư duy sản phẩm."}</h2>
          <p>{locale === "en" ? "The stack is practical: automation first, polished web when it matters, backend when the product needs it." : "Stack thực dụng: automation trước, web chỉn chu khi cần, backend khi sản phẩm cần."}</p>
        </div>
        <div className="capability-list">
          {skillCategories.map((category) => (
            <article className="capability-row" key={category.id}>
              <span className="capability-dot" style={{ background: category.color }} />
              <div>
                <h3>{t(category.label, locale)}</h3>
                <p>{t(category.summary, locale)}</p>
                <div className="tag-row compact">
                  {category.items.flatMap((item) => item.keywords.slice(0, 2)).slice(0, 6).map((keyword) => (
                    <span key={`${category.id}-${keyword}`}>{keyword}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-band split-section">
        <div className="section-heading sticky-heading">
          <p className="eyebrow">{locale === "en" ? "Experience" : "Kinh nghiệm"}</p>
          <h2>{locale === "en" ? "Work that connects AI to operations." : "Công việc nối AI với vận hành thật."}</h2>
        </div>
        <div className="timeline">
          {experienceEntries.map((entry) => (
            <article className="timeline-item" key={entry.id}>
              <BriefcaseBusiness aria-hidden="true" size={18} />
              <div>
                <p className="eyebrow">{t(entry.displayDate, locale)}</p>
                <h3>{t(entry.title, locale)} · {entry.company}</h3>
                <p>{t(entry.summary, locale)}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-band">
        <div className="section-heading editorial-heading">
          <p className="eyebrow">{locale === "en" ? "Writing" : "Bài viết"}</p>
          <h2>{locale === "en" ? "Notes from chatbot and automation work." : "Ghi chú từ công việc chatbot và automation."}</h2>
          <Link href="/blog">
            {locale === "en" ? "Read blog" : "Đọc blog"}
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>
        <div className="blog-grid">
          {blogPosts.slice(0, 3).map((post) => (
            <Link className="blog-card" key={post.slug} href={`/blog/${post.slug}`}>
              {post.featuredImage ? (
                <Image src={post.featuredImage} alt="" width={720} height={420} sizes="(max-width: 760px) 100vw, 33vw" />
              ) : null}
              <div>
                <p className="eyebrow">{post.category ?? "Blog"} · {post.readTime ?? 6} min</p>
                <h3>{post.title}</h3>
                <p>{post.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="contact-cta">
        <div>
          <p className="eyebrow">{locale === "en" ? "Signal beacon" : "Đèn tín hiệu"}</p>
          <h2>{locale === "en" ? "Need an AI builder who ships?" : "Cần một AI builder ship được việc?"}</h2>
          <p>{locale === "en" ? "Email works best. GitHub is open for code signals." : "Email là nhanh nhất. GitHub luôn mở để xem tín hiệu code."}</p>
        </div>
        <div className="hero-actions">
          <a className="button-primary" href={`mailto:${siteIdentity.contacts.email}`}>
            <Mail aria-hidden="true" size={18} />
            {siteIdentity.contacts.email}
          </a>
          <a className="button-secondary" href={siteIdentity.contacts.github} target="_blank" rel="noreferrer">
            <Code2 aria-hidden="true" size={18} />
            GitHub
          </a>
        </div>
      </section>
    </div>
  );
}
