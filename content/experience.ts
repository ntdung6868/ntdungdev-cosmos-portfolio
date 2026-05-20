import type { LocalizedText } from "./portfolio";

export type ExperienceEntry = {
  id: string;
  company: string;
  title: LocalizedText;
  location: LocalizedText;
  startDate: string;
  endDate: string | "present";
  displayDate: LocalizedText;
  summary: LocalizedText;
  highlights: LocalizedText[];
  tech: string[];
  confidentiality?: {
    isPrivate: boolean;
    note: LocalizedText;
  };
};

export const experienceEntries: readonly ExperienceEntry[] = [
  {
    id: "quang-cao-viet-technical-ai-engineer",
    company: "Quang Cao Viet",
    title: {
      en: "Technical AI Engineer",
      vi: "Kỹ sư AI Kỹ thuật",
    },
    location: {
      en: "Vietnam",
      vi: "Việt Nam",
    },
    startDate: "2025-09",
    endDate: "present",
    displayDate: {
      en: "Sep 2025 - Present",
      vi: "09/2025 - hiện tại",
    },
    summary: {
      en: "Builds AI chatbots, n8n and LLM automation pipelines, internal operations tooling, and AI enablement for office teams.",
      vi: "Xây dựng chatbot AI, pipeline tự động hóa n8n + LLM, công cụ vận hành nội bộ và hỗ trợ đội ngũ văn phòng ứng dụng AI.",
    },
    highlights: [
      {
        en: "Designed and shipped AI chatbot workflows for business use cases.",
        vi: "Thiết kế và triển khai workflow chatbot AI cho các bài toán doanh nghiệp.",
      },
      {
        en: "Built n8n + LLM automation pipelines for internal HR and operations workflows.",
        vi: "Xây dựng pipeline tự động hóa n8n + LLM cho quy trình HR và vận hành nội bộ.",
      },
      {
        en: "Delivered one private internal HR system currently used in production, described publicly only at a high level.",
        vi: "Triển khai một hệ thống HR nội bộ riêng tư đang chạy production, chỉ mô tả công khai ở mức tổng quan.",
      },
      {
        en: "Mentored office staff on practical AI usage, prompt workflows, and automation habits.",
        vi: "Hướng dẫn nhân sự văn phòng sử dụng AI thực tế, quy trình prompt và thói quen tự động hóa.",
      },
    ],
    tech: ["n8n", "LLM", "RAG", "Chatbot architecture", "Automation", "Internal tools"],
    confidentiality: {
      isPrivate: true,
      note: {
        en: "Private internal systems must not expose screenshots, customer data, employee data, or implementation details.",
        vi: "Hệ thống nội bộ riêng tư không được hiển thị ảnh chụp, dữ liệu khách hàng, dữ liệu nhân sự hoặc chi tiết triển khai.",
      },
    },
  },
  {
    id: "frontend-freelance",
    company: "Freelance",
    title: {
      en: "Frontend Developer / Freelance",
      vi: "Frontend Developer / Freelancer",
    },
    location: {
      en: "Vietnam / Remote",
      vi: "Việt Nam / Remote",
    },
    startDate: "2024-01",
    endDate: "2025-08",
    displayDate: {
      en: "2024 - 2025",
      vi: "2024 - 2025",
    },
    summary: {
      en: "Built responsive web interfaces, landing pages, and product UIs while developing a stronger full-stack foundation.",
      vi: "Xây dựng giao diện web responsive, landing page và UI sản phẩm trong giai đoạn phát triển nền tảng full-stack.",
    },
    highlights: [
      {
        en: "Delivered practical frontend work with React, TypeScript, and modern CSS workflows.",
        vi: "Triển khai các sản phẩm frontend thực tế với React, TypeScript và quy trình CSS hiện đại.",
      },
      {
        en: "Worked across landing pages, dashboards, and product-style web applications.",
        vi: "Làm việc trên landing page, dashboard và ứng dụng web dạng sản phẩm.",
      },
      {
        en: "Used freelance work as a launchpad into AI tooling, automation, and deeper backend development.",
        vi: "Dùng kinh nghiệm freelance làm bước đệm sang công cụ AI, tự động hóa và backend sâu hơn.",
      },
    ],
    tech: ["React", "TypeScript", "Tailwind CSS", "Next.js", "Responsive UI"],
  },
];
