export type Project = {
  slug: string;
  title: string;
  tagline: string;
  /** GitHub repo name under github.com/ntdung6868 (identity / stats key) */
  repo: string;
  /** npm package id, if published */
  npm?: string;
  language: string;
  tags: string[];
  featured?: boolean;
  /**
   * Authorship. "author" (default) = my own project; "contributor" = I
   * contribute to an upstream project I don't own (shown honestly as such).
   */
  role?: "author" | "contributor";
  links: {
    /** Public GitHub URL. Omitted for private repos (live demo only). */
    github?: string;
    npm?: string;
    /** live demo / deployed site */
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
    role: "contributor",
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
    role: "author",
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
    role: "author",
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
    role: "contributor",
    links: { github: gh("9router") },
  },
  {
    slug: "ai-chatbot-landing",
    title: "AI Chatbot — Landing & Widget",
    tagline:
      "Marketing landing page and embeddable AI chat widget for a WordPress chatbot product.",
    repo: "landing-chatbot-ai",
    language: "JavaScript",
    tags: ["Chatbot", "Landing", "WordPress", "Marketing"],
    role: "author",
    // Private repo → live demo only, no GitHub link.
    links: { demo: "https://chatbot.ntdungdev.id.vn/" },
  },
  {
    slug: "social-comments-scraper",
    title: "Social Comments Scraper",
    tagline:
      "Full-stack scraper that harvests and structures social comments at scale.",
    repo: "Web-Social-Comment-Scraper-Reactjs",
    language: "TypeScript",
    tags: ["Scraper", "React", "Automation", "Data"],
    role: "author",
    // Private repo → live demo only, no GitHub link.
    links: { demo: "https://crawlcomments.duckdns.org/" },
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
