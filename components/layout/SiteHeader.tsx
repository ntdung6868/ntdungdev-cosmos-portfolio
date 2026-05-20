"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Code2, Languages, Mail, Sparkles } from "lucide-react";
import { useLocale } from "@/components/layout/LocaleProvider";
import { siteIdentity } from "@/content/portfolio";

const nav = [
  { href: "/about", en: "About", vi: "Giới thiệu" },
  { href: "/skills", en: "Skills", vi: "Kỹ năng" },
  { href: "/projects", en: "Projects", vi: "Dự án" },
  { href: "/experience", en: "Experience", vi: "Kinh nghiệm" },
  { href: "/blog", en: "Blog", vi: "Bài viết" },
  { href: "/contact", en: "Contact", vi: "Liên hệ" },
];

export function SiteHeader() {
  const { locale, setLocale } = useLocale();
  const pathname = usePathname();
  const nextLocale = locale === "en" ? "vi" : "en";

  return (
    <header className="site-header">
      <Link className="brand-mark" href="/" aria-label="Tri Dung Nguyen home">
        <Sparkles aria-hidden="true" size={17} />
        <span>Tri Dung</span>
        <small>AI Engineer</small>
      </Link>

      <nav className="main-nav" aria-label="Main navigation">
        {nav.map((item) => {
          const active = pathname === item.href || (item.href !== "/about" && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} className={active ? "active" : ""}>
              {item[locale]}
            </Link>
          );
        })}
      </nav>

      <div className="header-actions">
        <button
          className="icon-button"
          type="button"
          onClick={() => setLocale(nextLocale)}
          aria-label={locale === "en" ? "Switch to Vietnamese" : "Đổi sang tiếng Anh"}
          title={locale === "en" ? "Switch to Vietnamese" : "Đổi sang tiếng Anh"}
        >
          <Languages aria-hidden="true" size={18} />
          <span>{nextLocale.toUpperCase()}</span>
        </button>
        <a
          className="icon-button hide-mobile"
          href={siteIdentity.contacts.github}
          aria-label="GitHub"
          target="_blank"
          rel="noreferrer"
          title="GitHub"
        >
          <Code2 aria-hidden="true" size={18} />
        </a>
        <a
          className="icon-button hide-mobile"
          href={`mailto:${siteIdentity.contacts.email}`}
          aria-label="Email"
          title="Email"
        >
          <Mail aria-hidden="true" size={18} />
        </a>
      </div>
    </header>
  );
}
