import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Code2, Cpu, GitBranch, Mail, Rocket, ShieldCheck, Sparkles, Workflow } from "lucide-react";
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

  return (
    <div className="classic-stack">
      <section className="intro-panel section-band premium-intro">
        <p className="eyebrow">{locale === "en" ? "AI engineer portfolio" : "Portfolio kỹ sư AI"}</p>
        <h2>{locale === "en" ? "Builder proof, not brochure noise." : "Bằng chứng builder, không phải brochure."}</h2>
        <p className="lead">{t(siteIdentity.heroSubtitle, locale)}</p>
        <p>{t(siteIdentity.background, locale)}</p>
        <div className="signal-strip" aria-label={locale === "en" ? "Portfolio signals" : "Tín hiệu portfolio"}>
          <div>
            <Cpu aria-hidden="true" size={18} />
            <span>{locale === "en" ? "Current role" : "Vai trò hiện tại"}</span>
            <strong>{t(siteIdentity.role, locale)}</strong>
          </div>
          <div>
            <Rocket aria-hidden="true" size={18} />
            <span>{locale === "en" ? "Personal builds" : "Sản phẩm cá nhân"}</span>
            <strong>{personalNodes.length}</strong>
          </div>
          <div>
            <GitBranch aria-hidden="true" size={18} />
            <span>{locale === "en" ? "Contribution belt" : "Vành đai đóng góp"}</span>
            <strong>{contributionNodes.length}</strong>
          </div>
          <div>
            <Workflow aria-hidden="true" size={18} />
            <span>{locale === "en" ? "Core stack" : "Stack chính"}</span>
            <strong>LLM / n8n / Next.js / Go</strong>
          </div>
        </div>
        <div className="cta-row">
          <Link className="primary-action" href="#featured-work">
            <Rocket aria-hidden="true" size={18} />
            {locale === "en" ? "View work" : "Xem sản phẩm"}
          </Link>
          <Link className="secondary-action" href="/contact">
            <Mail aria-hidden="true" size={18} />
            {locale === "en" ? "Contact" : "Liên hệ"}
          </Link>
        </div>
      </section>

      <section className="section-band orbit-map-section">
        <div className="section-heading">
          <p className="eyebrow">{locale === "en" ? "Cosmos navigation" : "Điều hướng cosmos"}</p>
          <h2>{locale === "en" ? "A portfolio mapped like a product system." : "Portfolio được map như một hệ sản phẩm."}</h2>
        </div>
        <div className="section-grid">
          {primarySections.map((section) => (
            <Link className="feature-card" key={section.id} href={section.route}>
              <Sparkles aria-hidden="true" size={20} />
              <h3>{t(section.label, locale)}</h3>
              <p>{t(section.summary, locale)}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="featured-work" className="section-band">
        <div className="section-heading">
          <p className="eyebrow">{locale === "en" ? "Featured work" : "Sản phẩm nổi bật"}</p>
          <h2>{locale === "en" ? "Products and tools with clear ownership." : "Sản phẩm và công cụ có ownership rõ ràng."}</h2>
        </div>
        <div className="project-grid">
          {personalNodes.map((node) => {
            const project = projects.find((item) => item.slug === node.slug);
            return (
              <Link className="project-card" key={node.id} href={node.route}>
                <div className="card-orb" style={{ background: node.visual.primaryColor, color: node.visual.primaryColor }} />
                <div className="card-meta">
                  <span>{project?.year ?? "2026"}</span>
                  <span>{project?.role ?? "Creator"}</span>
                  <span>{project?.status ?? "Active"}</span>
                </div>
                <h3>{t(node.label, locale)}</h3>
                <p>{t(node.summary, locale)}</p>
                <p className="impact-line">{project ? t(project.impact, locale) : t(node.summary, locale)}</p>
                <div className="tag-row compact">
                  {(project?.tech ?? []).slice(0, 4).map((tech) => <span key={tech}>{tech}</span>)}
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

      <section className="section-band muted-band contribution-belt">
        <div className="section-heading">
          <p className="eyebrow">{locale === "en" ? "Contribution belt" : "Vành đai đóng góp"}</p>
          <h2>{locale === "en" ? "Contributions & active forks, labeled honestly." : "Đóng góp & fork, ghi nhận minh bạch."}</h2>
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

      <section className="section-band">
        <div className="section-heading">
          <p className="eyebrow">{locale === "en" ? "Skills cluster" : "Cụm kỹ năng"}</p>
          <h2>{locale === "en" ? "What I build with" : "Mình xây dựng bằng gì"}</h2>
        </div>
        <div className="skill-grid">
          {skillCategories.map((category) => (
            <article className="skill-card" key={category.id}>
              <span style={{ background: category.color }} />
              <h3>{t(category.label, locale)}</h3>
              <p>{t(category.summary, locale)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-band">
        <div className="section-heading">
          <p className="eyebrow">{locale === "en" ? "Experience" : "Kinh nghiệm"}</p>
          <h2>{locale === "en" ? "Builder timeline" : "Dòng thời gian builder"}</h2>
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
        <div className="section-heading">
          <p className="eyebrow">{locale === "en" ? "Static blog" : "Blog tĩnh"}</p>
          <h2>{locale === "en" ? "AI chatbot notes" : "Ghi chú chatbot AI"}</h2>
        </div>
        <div className="blog-grid">
          {blogPosts.slice(0, 3).map((post) => (
            <Link className="blog-card" key={post.slug} href={`/blog/${post.slug}`}>
              {post.featuredImage ? (
                <Image src={post.featuredImage} alt="" width={640} height={360} sizes="(max-width: 760px) 100vw, 33vw" />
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

      <section className="section-band contact-band">
        <p className="eyebrow">{locale === "en" ? "Signal beacon" : "Đèn tín hiệu"}</p>
        <h2>{locale === "en" ? "Let’s ship something useful." : "Cùng ship thứ gì đó hữu ích."}</h2>
        <div className="cta-row">
          <a className="primary-action" href={`mailto:${siteIdentity.contacts.email}`}>
            <Mail aria-hidden="true" size={18} />
            {siteIdentity.contacts.email}
          </a>
          <a className="secondary-action" href={siteIdentity.contacts.github} target="_blank" rel="noreferrer">
            <Code2 aria-hidden="true" size={18} />
            GitHub
          </a>
        </div>
      </section>
    </div>
  );
}
