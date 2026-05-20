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
      <article className="detail-page">
        <p className="eyebrow">{t(siteIdentity.role, locale)}</p>
        <h2>{siteIdentity.name}</h2>
        <p className="lead">{t(siteIdentity.tagline, locale)}</p>
        <p>{t(siteIdentity.background, locale)}</p>
        <p>
          {locale === "en"
            ? "I like building useful systems: AI chatbots, automation pipelines, CLI tools, web products, and the small pieces of developer experience that make shipping faster."
            : "Mình thích xây dựng hệ thống hữu ích: chatbot AI, pipeline tự động hóa, CLI tools, sản phẩm web và những chi tiết developer experience giúp ship nhanh hơn."}
        </p>
      </article>
    </PortfolioExperience>
  );
}
