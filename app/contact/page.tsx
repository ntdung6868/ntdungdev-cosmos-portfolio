import { PortfolioExperience } from "@/components/PortfolioExperience";
import { ContactActions } from "@/components/fallback/ContactActions";
import { siteIdentity } from "@/content/portfolio";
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
      <section className="page-shell contact-page">
        <header className="page-intro">
          <p className="eyebrow">{locale === "en" ? "Signal beacon" : "Đèn tín hiệu"}</p>
          <h1>{locale === "en" ? "Contact" : "Liên hệ"}</h1>
          <p className="hero-lede">
            {locale === "en"
              ? `No contact form in v1. Email ${siteIdentity.contacts.email} or use direct profile links.`
              : `V1 không dùng form liên hệ. Gửi email ${siteIdentity.contacts.email} hoặc dùng link trực tiếp.`}
          </p>
        </header>
        <ContactActions locale={locale} />
      </section>
    </PortfolioExperience>
  );
}
