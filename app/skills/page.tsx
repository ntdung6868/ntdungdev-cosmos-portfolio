import { PortfolioExperience } from "@/components/PortfolioExperience";
import { skillCategories } from "@/content/skills";
import { getRequestLocale, t } from "@/lib/locale";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Skills",
  description: "AI/LLM, frontend, backend, DevOps, automation, and tooling skills by Tri Dung Nguyen.",
  path: "/skills",
});

export default async function SkillsPage() {
  const locale = await getRequestLocale();

  return (
    <PortfolioExperience initialFocusId="skills" isDeepLink>
      <section className="page-shell">
        <header className="page-intro">
          <p className="eyebrow">{locale === "en" ? "Capability clusters" : "Cụm năng lực"}</p>
          <h1>{locale === "en" ? "Skills" : "Kỹ năng"}</h1>
          <p className="hero-lede">
            {locale === "en"
              ? "Practical engineering across AI systems, frontend craft, backend services, DevOps, and developer tooling."
              : "Kỹ năng thực chiến trên hệ thống AI, frontend, backend, DevOps và developer tooling."}
          </p>
        </header>

        <div className="skill-matrix">
          {skillCategories.map((category) => (
            <article className="skill-card" key={category.id}>
              <span className="capability-dot" style={{ background: category.color }} />
              <h2>{t(category.label, locale)}</h2>
              <p>{t(category.summary, locale)}</p>
              <ul>
                {category.items.map((item) => (
                  <li key={item.name}>
                    <strong>{item.name}</strong>
                    <span>{t(item.summary, locale)}</span>
                    <small>{item.keywords.join(" · ")}</small>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </PortfolioExperience>
  );
}
