export type Project = {
  slug: string;
  title: string;
  tagline: string;
  /** GitHub repo name under github.com/ntdung6868 */
  repo: string;
  /** npm package id, if published */
  npm?: string;
  language: string;
  tags: string[];
  featured?: boolean;
  links: {
    github: string;
    npm?: string;
    demo?: string;
  };
};

function gh(repo: string) {
  return `https://github.com/ntdung6868/${repo}`;
}

export const projects: Project[] = [
  {
    slug: "cliproxyapi",
    title: "CLIProxyAPI",
    tagline:
      "Wrap Gemini CLI, ChatGPT Codex, Claude Code & Qwen as one OpenAI/Gemini/Claude-compatible API.",
    repo: "CLIProxyAPI",
    language: "Python",
    tags: ["AI Gateway", "Proxy", "OAuth", "Account Pool", "Python"],
    featured: true,
    links: { github: gh("CLIProxyAPI") },
  },
  {
    slug: "codex-cli-switcher",
    title: "codex-cli-switcher (cxsw)",
    tagline:
      "macOS CLI that routes the OpenAI Codex CLI between native ChatGPT, CLIProxyAPI, and 9Router backends.",
    repo: "codex-cli-switcher",
    npm: "codex-cli-switcher",
    language: "Python",
    tags: ["CLI", "Codex", "macOS", "Developer Tools"],
    featured: true,
    links: {
      github: gh("codex-cli-switcher"),
      npm: "https://www.npmjs.com/package/codex-cli-switcher",
    },
  },
  {
    slug: "claude-account-switcher",
    title: "claude-account-switcher (csw)",
    tagline:
      "Switch between multiple Claude Code accounts on one machine — OAuth snapshots, secure by construction.",
    repo: "claude-account-switcher",
    npm: "claude-cli-switcher",
    language: "Shell",
    tags: ["CLI", "Claude Code", "OAuth", "Cross-platform"],
    featured: true,
    links: {
      github: gh("claude-account-switcher"),
      npm: "https://www.npmjs.com/package/claude-cli-switcher",
    },
  },
  {
    slug: "9router",
    title: "9router",
    tagline:
      "Connect Claude Code, Codex, Cursor, Cline & Copilot through one local router.",
    repo: "9router",
    language: "JavaScript",
    tags: ["Router", "AI Coding", "Local Proxy"],
    links: { github: gh("9router") },
  },
  {
    slug: "ai-chatbot-plugin",
    title: "AI Chatbot WordPress Plugin",
    tagline:
      "Drop-in AI chat widget for WordPress sites, with a marketing landing page.",
    repo: "plugin-chatbotAI",
    language: "PHP",
    tags: ["WordPress", "Chatbot", "PHP", "Landing"],
    links: {
      github: gh("plugin-chatbotAI"),
      demo: "https://github.com/ntdung6868/ai-chat-bot-plugin-landing",
    },
  },
  {
    slug: "social-comments-scraper",
    title: "Social Comments Scraper",
    tagline:
      "Full-stack scraper that harvests and structures social comments at scale.",
    repo: "Web-Social-Comment-Scraper-Reactjs",
    language: "TypeScript",
    tags: ["Scraper", "React", "Automation", "Data"],
    links: { github: gh("Web-Social-Comment-Scraper-Reactjs") },
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
