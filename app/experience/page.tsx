import { LockKeyhole } from "lucide-react";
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
      <section className="page-shell">
        <header className="page-intro">
          <p className="eyebrow">{locale === "en" ? "Work timeline" : "Dòng thời gian công việc"}</p>
          <h1>{locale === "en" ? "Experience" : "Kinh nghiệm"}</h1>
          <p className="hero-lede">
            {locale === "en"
              ? "A builder path from frontend delivery into AI automation, chatbot systems, and internal operations tooling."
              : "Hành trình builder từ frontend sang AI automation, chatbot system và công cụ vận hành nội bộ."}
          </p>
        </header>

        <div className="timeline timeline-large">
          {experienceEntries.map((entry) => (
            <article className="timeline-item" key={entry.id}>
              <div>
                <p className="eyebrow">{t(entry.displayDate, locale)}</p>
                <h2>{t(entry.title, locale)} · {entry.company}</h2>
                <p>{t(entry.summary, locale)}</p>
                <div className="tag-row compact">
                  {entry.tech.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
                <ul>
                  {entry.highlights.map((highlight) => (
                    <li key={highlight.en}>{t(highlight, locale)}</li>
                  ))}
                </ul>
                {entry.confidentiality?.isPrivate ? (
                  <p className="authorship-note">
                    <LockKeyhole aria-hidden="true" size={16} />
                    {t(entry.confidentiality.note, locale)}
                  </p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </PortfolioExperience>
  );
}
