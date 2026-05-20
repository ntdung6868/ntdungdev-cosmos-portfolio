import type { LocalizedText } from "./portfolio";

export type SkillItem = {
  name: string;
  summary: LocalizedText;
  keywords: string[];
};

export type SkillCategory = {
  id: string;
  label: LocalizedText;
  sceneClusterId: string;
  color: string;
  summary: LocalizedText;
  items: SkillItem[];
};

export const skillCategories = [
  {
    id: "ai-llm",
    label: { en: "AI / LLM", vi: "AI / LLM" },
    sceneClusterId: "skills-ai-llm-cluster",
    color: "#26F3FF",
    summary: {
      en: "Chatbot architecture, RAG, n8n workflows, prompt engineering, and practical LLM automation.",
      vi: "Kiến trúc chatbot, RAG, workflow n8n, prompt engineering và tự động hóa LLM thực tế.",
    },
    items: [
      {
        name: "n8n automation",
        summary: {
          en: "Builds multi-step automation pipelines connected to LLMs and business workflows.",
          vi: "Xây dựng pipeline tự động hóa nhiều bước kết nối LLM với quy trình doanh nghiệp.",
        },
        keywords: ["n8n", "workflow", "automation", "webhook"],
      },
      {
        name: "RAG",
        summary: {
          en: "Designs retrieval flows for chatbot and knowledge-base experiences.",
          vi: "Thiết kế luồng truy xuất tri thức cho chatbot và trải nghiệm knowledge base.",
        },
        keywords: ["retrieval", "embedding", "knowledge base", "chatbot"],
      },
      {
        name: "Prompt engineering",
        summary: {
          en: "Creates repeatable prompts and operating patterns for staff and internal tools.",
          vi: "Tạo prompt và pattern vận hành có thể lặp lại cho nhân sự và công cụ nội bộ.",
        },
        keywords: ["prompting", "evaluation", "system prompts", "operations"],
      },
    ],
  },
  {
    id: "frontend",
    label: { en: "Frontend", vi: "Frontend" },
    sceneClusterId: "skills-frontend-cluster",
    color: "#6366F1",
    summary: {
      en: "React, Next.js 16, TypeScript, Tailwind CSS, and React Three Fiber.",
      vi: "React, Next.js 16, TypeScript, Tailwind CSS và React Three Fiber.",
    },
    items: [
      {
        name: "React / Next.js",
        summary: {
          en: "Builds route-driven, component-based web apps with strong UX and performance awareness.",
          vi: "Xây dựng web app theo route và component, chú trọng UX và hiệu năng.",
        },
        keywords: ["React", "Next.js 16", "App Router", "SSR"],
      },
      {
        name: "TypeScript",
        summary: {
          en: "Uses typed data models for safer product code and content-driven systems.",
          vi: "Dùng mô hình dữ liệu có type để code sản phẩm và hệ thống content an toàn hơn.",
        },
        keywords: ["types", "interfaces", "content registry"],
      },
      {
        name: "React Three Fiber",
        summary: {
          en: "Applies 3D web techniques through this cosmos portfolio and earlier experiments.",
          vi: "Ứng dụng kỹ thuật web 3D qua portfolio vũ trụ này và các thử nghiệm trước đó.",
        },
        keywords: ["R3F", "three.js", "drei", "WebGL2"],
      },
    ],
  },
  {
    id: "backend",
    label: { en: "Backend", vi: "Backend" },
    sceneClusterId: "skills-backend-cluster",
    color: "#A7F3D0",
    summary: {
      en: "Go, Python, Node.js, PHP, WordPress, APIs, and pragmatic service design.",
      vi: "Go, Python, Node.js, PHP, WordPress, API và thiết kế service thực dụng.",
    },
    items: [
      {
        name: "Go",
        summary: {
          en: "Builds compact backend tools and single-binary services such as TeleCloud.",
          vi: "Xây dựng công cụ backend gọn và service một binary như TeleCloud.",
        },
        keywords: ["Go", "single binary", "backend"],
      },
      {
        name: "Python / Node.js",
        summary: {
          en: "Uses scripting and server-side JavaScript for automation, APIs, and tooling.",
          vi: "Dùng scripting và JavaScript server-side cho automation, API và tooling.",
        },
        keywords: ["Python", "Node.js", "API", "automation"],
      },
      {
        name: "PHP / WordPress",
        summary: {
          en: "Builds WordPress plugin functionality and product-facing integrations.",
          vi: "Xây dựng chức năng plugin WordPress và tích hợp hướng sản phẩm.",
        },
        keywords: ["PHP", "WordPress", "plugin"],
      },
    ],
  },
  {
    id: "devops",
    label: { en: "DevOps", vi: "DevOps" },
    sceneClusterId: "skills-devops-cluster",
    color: "#FBBF24",
    summary: {
      en: "Linux VPS operations, Docker, Vercel deployments, and GitHub Actions.",
      vi: "Vận hành VPS Linux, Docker, deploy Vercel và GitHub Actions.",
    },
    items: [
      {
        name: "VPS / Linux",
        summary: {
          en: "Deploys and maintains practical web services on Linux servers.",
          vi: "Deploy và duy trì dịch vụ web thực tế trên server Linux.",
        },
        keywords: ["Linux", "VPS", "server"],
      },
      {
        name: "Docker",
        summary: {
          en: "Packages services for repeatable deployment and local development.",
          vi: "Đóng gói service để deploy và phát triển local ổn định hơn.",
        },
        keywords: ["Docker", "containers", "deployment"],
      },
      {
        name: "Vercel / GitHub Actions",
        summary: {
          en: "Ships frontend apps and automation workflows with managed deployment tooling.",
          vi: "Ship frontend app và workflow tự động hóa bằng công cụ deploy được quản lý.",
        },
        keywords: ["Vercel", "CI", "GitHub Actions"],
      },
    ],
  },
  {
    id: "tooling",
    label: { en: "Tooling", vi: "Tooling" },
    sceneClusterId: "skills-tooling-cluster",
    color: "#818CF8",
    summary: {
      en: "Web scraping, automation, account switchers, proxy workflows, and CLI utilities.",
      vi: "Web scraping, automation, công cụ đổi tài khoản, proxy workflow và tiện ích CLI.",
    },
    items: [
      {
        name: "Web scraping",
        summary: {
          en: "Builds scraping interfaces and automation helpers for social/comment data workflows.",
          vi: "Xây dựng giao diện scraping và helper tự động hóa cho luồng dữ liệu social/comment.",
        },
        keywords: ["scraping", "React UI", "automation"],
      },
      {
        name: "CLI tools",
        summary: {
          en: "Creates small terminal tools that reduce setup and context-switching friction.",
          vi: "Tạo công cụ terminal nhỏ để giảm ma sát khi setup và đổi ngữ cảnh.",
        },
        keywords: ["CLI", "shell", "npm package", "developer experience"],
      },
      {
        name: "AI developer tooling",
        summary: {
          en: "Works on routing, proxy, and account workflows around modern AI coding tools.",
          vi: "Làm việc với routing, proxy và account workflow xoay quanh công cụ AI coding hiện đại.",
        },
        keywords: ["Codex", "Claude Code", "proxy", "router"],
      },
    ],
  },
] as const satisfies readonly SkillCategory[];
