"use client";

import { useState } from "react";
import { BriefcaseBusiness, Code2, Copy, Mail, MessageCircle, Network } from "lucide-react";
import { siteIdentity } from "@/content/portfolio";
import type { Locale } from "@/content/portfolio";

export function ContactActions({ locale }: { locale: Locale }) {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    await navigator.clipboard.writeText(siteIdentity.contacts.email);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="contact-grid">
      <section>
        <p className="eyebrow">{locale === "en" ? "Best signal" : "Kênh tốt nhất"}</p>
        <a className="contact-card primary-contact" href={`mailto:${siteIdentity.contacts.email}`}>
          <Mail aria-hidden="true" size={20} />
          <span>
            <strong>{siteIdentity.contacts.email}</strong>
            <small>{locale === "en" ? "Email me directly" : "Gửi email trực tiếp"}</small>
          </span>
        </a>
        <button className="contact-card" type="button" onClick={copyEmail}>
          <Copy aria-hidden="true" size={20} />
          <span>
            <strong>{copied ? (locale === "en" ? "Copied" : "Đã copy") : locale === "en" ? "Copy email" : "Copy email"}</strong>
            <small>{locale === "en" ? "No form, no spam trap" : "Không form, không bẫy spam"}</small>
          </span>
        </button>
      </section>

      <section>
        <p className="eyebrow">{locale === "en" ? "Code and career" : "Code và hồ sơ"}</p>
        <a className="contact-card" href={siteIdentity.contacts.github} target="_blank" rel="noreferrer">
          <Code2 aria-hidden="true" size={20} />
          <span>
            <strong>GitHub</strong>
            <small>github.com/ntdung6868</small>
          </span>
        </a>
        <a className="contact-card" href={siteIdentity.contacts.linkedin} target="_blank" rel="noreferrer">
          <BriefcaseBusiness aria-hidden="true" size={20} />
          <span>
            <strong>LinkedIn</strong>
            <small>{locale === "en" ? "Placeholder until real URL" : "Chờ thay URL thật"}</small>
          </span>
        </a>
      </section>

      <section>
        <p className="eyebrow">{locale === "en" ? "Vietnam audience" : "Kênh Việt Nam"}</p>
        <a className="contact-card" href={siteIdentity.contacts.facebook} target="_blank" rel="noreferrer">
          <Network aria-hidden="true" size={20} />
          <span>
            <strong>Facebook</strong>
            <small>{locale === "en" ? "Placeholder" : "Chờ cập nhật"}</small>
          </span>
        </a>
        <a className="contact-card" href={siteIdentity.contacts.zalo} target="_blank" rel="noreferrer">
          <MessageCircle aria-hidden="true" size={20} />
          <span>
            <strong>Zalo</strong>
            <small>{locale === "en" ? "Placeholder" : "Chờ cập nhật"}</small>
          </span>
        </a>
      </section>
    </div>
  );
}
