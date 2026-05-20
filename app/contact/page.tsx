import { PortfolioExperience } from "@/components/PortfolioExperience";
import { ContactActions } from "@/components/fallback/ContactActions";
import { getRequestLocale } from "@/lib/locale";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Contact",
  description: "Contact Tri Dung Nguyen by email, GitHub, LinkedIn, Facebook, or Zalo.",
  path: "/contact",
});

export default async function ContactPage() {
  const locale = await getRequestLocale();

  return (
    <PortfolioExperience initialFocusId="contact" isDeepLink>
      <section className="detail-page contact-page">
        <p className="eyebrow">{locale === "en" ? "Signal beacon" : "Đèn tín hiệu"}</p>
        <h2>{locale === "en" ? "Contact" : "Liên hệ"}</h2>
        <p className="lead">
          {locale === "en"
            ? "No contact form in v1. Use direct links, cleaner signal."
            : "V1 không dùng form liên hệ. Dùng link trực tiếp cho gọn và sạch spam."}
        </p>
        <ContactActions locale={locale} />
      </section>
    </PortfolioExperience>
  );
}
