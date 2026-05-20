import { PortfolioExperience } from "@/components/PortfolioExperience";
import { experienceEntries } from "@/content/experience";
import { getRequestLocale, t } from "@/lib/locale";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Experience",
  description: "Work experience for Tri Dung Nguyen: Technical AI Engineer, automation builder, and frontend developer.",
  path: "/experience",
});

export default async function ExperiencePage() {
  const locale = await getRequestLocale();

  return (
    <PortfolioExperience initialFocusId="experience" isDeepLink>
      <section className="detail-page">
        <p className="eyebrow">{locale === "en" ? "Work timeline" : "Dòng thời gian công việc"}</p>
        <h2>{locale === "en" ? "Experience" : "Kinh nghiệm"}</h2>
        <div className="timeline">
          {experienceEntries.map((entry) => (
            <article className="timeline-item" key={entry.id}>
              <div>
                <p className="eyebrow">{t(entry.displayDate, locale)}</p>
                <h3>{t(entry.title, locale)} · {entry.company}</h3>
                <p>{t(entry.summary, locale)}</p>
                <ul>
                  {entry.highlights.map((highlight) => (
                    <li key={highlight.en}>{t(highlight, locale)}</li>
                  ))}
                </ul>
                {entry.confidentiality?.isPrivate ? (
                  <p className="authorship-note">{t(entry.confidentiality.note, locale)}</p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </PortfolioExperience>
  );
}
