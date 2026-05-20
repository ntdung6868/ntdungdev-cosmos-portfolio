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
      <section className="detail-page">
        <p className="eyebrow">{locale === "en" ? "Capability clusters" : "Cụm năng lực"}</p>
        <h2>{locale === "en" ? "Skills" : "Kỹ năng"}</h2>
        <div className="skill-grid">
          {skillCategories.map((category) => (
            <article className="skill-card" key={category.id}>
              <span style={{ background: category.color }} />
              <h3>{t(category.label, locale)}</h3>
              <p>{t(category.summary, locale)}</p>
              <ul>
                {category.items.map((item) => (
                  <li key={item.name}>
                    <strong>{item.name}</strong>
                    <small>{t(item.summary, locale)}</small>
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
