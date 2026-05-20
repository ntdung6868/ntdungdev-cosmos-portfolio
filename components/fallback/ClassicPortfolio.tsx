import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Code2, Mail, Rocket, ShieldCheck, Sparkles } from "lucide-react";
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
      <section className="intro-panel section-band">
        <p className="eyebrow">{t(siteIdentity.role, locale)}</p>
        <h2>
          {siteIdentity.name}
          <span>{siteIdentity.nativeName}</span>
        </h2>
        <p className="lead">{t(siteIdentity.tagline, locale)}</p>
        <p>{t(siteIdentity.background, locale)}</p>
        <div className="cta-row">
          <Link className="primary-action" href="/projects">
            <Rocket aria-hidden="true" size={18} />
            {locale === "en" ? "See projects" : "Xem dự án"}
          </Link>
          <Link className="secondary-action" href="/contact">
            <Mail aria-hidden="true" size={18} />
            {locale === "en" ? "Contact" : "Liên hệ"}
          </Link>
        </div>
      </section>

      <section className="section-band">
        <div className="section-heading">
          <p className="eyebrow">{locale === "en" ? "Solar system map" : "Bản đồ hệ mặt trời"}</p>
          <h2>{locale === "en" ? "Deep-linkable sections" : "Các khu vực có link riêng"}</h2>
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

      <section className="section-band">
        <div className="section-heading">
          <p className="eyebrow">{locale === "en" ? "Personal build orbit" : "Quỹ đạo sản phẩm cá nhân"}</p>
          <h2>{locale === "en" ? "Main projects" : "Dự án chính"}</h2>
        </div>
        <div className="project-grid">
          {personalNodes.map((node) => {
            const project = projects.find((item) => item.slug === node.slug);
            return (
              <Link className="project-card" key={node.id} href={node.route}>
                <span className="planet-dot" style={{ background: node.visual.primaryColor }} />
                <p className="eyebrow">{project?.tech.slice(0, 3).join(" / ")}</p>
                <h3>{t(node.label, locale)}</h3>
                <p>{t(node.summary, locale)}</p>
                <span className="card-link">
                  {locale === "en" ? "Open mission" : "Mở nhiệm vụ"}
                  <ArrowRight aria-hidden="true" size={16} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-band muted-band">
        <div className="section-heading">
          <p className="eyebrow">{locale === "en" ? "Contribution belt" : "Vành đai đóng góp"}</p>
          <h2>{locale === "en" ? "Contributions & active forks" : "Đóng góp & fork đang làm"}</h2>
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
