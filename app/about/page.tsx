import { BadgeCheck, Cpu, Rocket, Workflow } from "lucide-react";
import { PortfolioExperience } from "@/components/PortfolioExperience";
import { siteIdentity } from "@/content/portfolio";
import { getRequestLocale, t } from "@/lib/locale";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "About",
  description: "About Tri Dung Nguyen, Technical AI Engineer and software engineering builder.",
  path: "/about",
});

export default async function AboutPage() {
  const locale = await getRequestLocale();

  return (
    <PortfolioExperience initialFocusId="about" isDeepLink>
      <article className="page-shell about-page">
        <header className="page-intro">
          <p className="eyebrow">{t(siteIdentity.role, locale)}</p>
          <h1>{siteIdentity.name}</h1>
          <p className="hero-lede">{t(siteIdentity.tagline, locale)}</p>
        </header>

        <section className="about-layout">
          <div className="prose">
            <p>{t(siteIdentity.background, locale)}</p>
            <p>
              {locale === "en"
                ? "I build useful systems: AI chatbots, automation pipelines, CLI tools, web products, and the small developer-experience pieces that make shipping faster."
                : "Mình xây dựng hệ thống hữu ích: chatbot AI, pipeline tự động hóa, CLI tool, sản phẩm web và những chi tiết developer experience giúp ship nhanh hơn."}
            </p>
            <p>
              {locale === "en"
                ? "The work style is direct: understand the workflow, design the smallest reliable system, then keep improving it until people can actually use it."
                : "Cách làm khá thẳng: hiểu workflow, thiết kế hệ thống nhỏ nhưng chắc, rồi cải tiến đến khi người dùng thật sự dùng được."}
            </p>
          </div>

          <div className="about-proof">
            <div>
              <Cpu aria-hidden="true" size={20} />
              <strong>{locale === "en" ? "AI systems" : "Hệ thống AI"}</strong>
              <span>{locale === "en" ? "Chatbots, RAG, n8n, LLM workflows" : "Chatbot, RAG, n8n, workflow LLM"}</span>
            </div>
            <div>
              <Workflow aria-hidden="true" size={20} />
              <strong>{locale === "en" ? "Operations tooling" : "Công cụ vận hành"}</strong>
              <span>{locale === "en" ? "Private HR and internal workflows at a high level only" : "HR/private workflow chỉ mô tả mức tổng quan"}</span>
            </div>
            <div>
              <Rocket aria-hidden="true" size={20} />
              <strong>{locale === "en" ? "Builder portfolio" : "Portfolio builder"}</strong>
              <span>{locale === "en" ? "Personal tools, live products, honest contributions" : "Tool cá nhân, sản phẩm live, đóng góp minh bạch"}</span>
            </div>
            <div>
              <BadgeCheck aria-hidden="true" size={20} />
              <strong>{locale === "en" ? "Current focus" : "Trọng tâm hiện tại"}</strong>
              <span>{locale === "en" ? "Technical AI Engineer at Quang Cao Viet" : "Kỹ sư AI kỹ thuật tại Quảng Cáo Việt"}</span>
            </div>
          </div>
        </section>
      </article>
    </PortfolioExperience>
  );
}
