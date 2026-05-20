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
    <div className="contact-list">
      <a href={`mailto:${siteIdentity.contacts.email}`}>
        <Mail aria-hidden="true" size={18} />
        {siteIdentity.contacts.email}
      </a>
      <button type="button" onClick={copyEmail}>
        <Copy aria-hidden="true" size={18} />
        {copied ? (locale === "en" ? "Copied" : "Đã copy") : locale === "en" ? "Copy email" : "Copy email"}
      </button>
      <a href={siteIdentity.contacts.github} target="_blank" rel="noreferrer">
        <Code2 aria-hidden="true" size={18} />
        GitHub
      </a>
      <a href={siteIdentity.contacts.linkedin} target="_blank" rel="noreferrer">
        <BriefcaseBusiness aria-hidden="true" size={18} />
        LinkedIn
      </a>
      <a href={siteIdentity.contacts.facebook} target="_blank" rel="noreferrer">
        <Network aria-hidden="true" size={18} />
        Facebook
      </a>
      <a href={siteIdentity.contacts.zalo} target="_blank" rel="noreferrer">
        <MessageCircle aria-hidden="true" size={18} />
        Zalo
      </a>
    </div>
  );
}
