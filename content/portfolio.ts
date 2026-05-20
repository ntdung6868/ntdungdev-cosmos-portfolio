export type Locale = "en" | "vi";

export type LocalizedText = {
  en: string;
  vi: string;
};

export type Authorship = "personal" | "contribution";

export type SectionId =
  | "home"
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "blog"
  | "contact";

export type NodeRole =
  | "identity-core"
  | "primary-section"
  | "personal-project"
  | "contribution";

export type CosmosNodeKind =
  | "sun-core"
  | "planet"
  | "star-cluster"
  | "space-station"
  | "comet-field"
  | "beacon"
  | "asteroid";

export type Vector3Tuple = [number, number, number];

export type CameraWaypoint = {
  position: Vector3Tuple;
  target: Vector3Tuple;
  fov: number;
  durationSeconds: number;
};

export type AssetPaths = {
  model?: string;
  texture?: string;
  poster?: string;
  fallbackImage?: string;
};

export type PlanetVisualParams = {
  kind: CosmosNodeKind;
  radius: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  emissiveStrength: number;
  hasAtmosphere: boolean;
  hasRings: boolean;
  hasTrail: boolean;
  shaderPreset:
    | "identity-core"
    | "ocean-tech"
    | "data-neon"
    | "station-metal"
    | "green-automation"
    | "violet-blog"
    | "contact-beacon"
    | "asteroid-contribution";
};

export type PortfolioNode = {
  id: string;
  slug?: string;
  section: SectionId;
  route: string;
  nodeRole: NodeRole;
  authorship: Authorship;
  label: LocalizedText;
  shortLabel?: LocalizedText;
  eyebrow: LocalizedText;
  summary: LocalizedText;
  inspectorSummary?: LocalizedText;
  orbitGroup?: "core" | "section" | "personal-project" | "contribution-belt";
  displayWeight?: "hero" | "primary" | "secondary" | "quiet";
  metrics?: readonly LocalizedText[];
  assetPaths: AssetPaths;
  scenePosition: Vector3Tuple;
  sceneScale: number;
  cameraWaypoint: CameraWaypoint;
  visual: PlanetVisualParams;
  tourOrder?: number;
  featured?: boolean;
};

export const siteIdentity = {
  name: "Tri Dung Nguyen",
  nativeName: "Nguyễn Trí Dũng",
  domain: "ntdungdev.id.vn",
  heroTitle: {
    en: "Tri Dung Nguyen",
    vi: "Nguyễn Trí Dũng",
  },
  heroSubtitle: {
    en: "Technical AI Engineer building AI automation, chatbots, and developer tools that ship.",
    vi: "Kỹ sư AI kỹ thuật xây dựng automation, chatbot và công cụ developer có thể ship thật.",
  },
  signature: {
    en: "Crazy programmer - professional & ambitious. I ship.",
    vi: "Lập trình viên máu lửa - chuyên nghiệp, tham vọng. Mình ship sản phẩm.",
  },
  tagline: {
    en: "Crazy programmer - professional & ambitious. I ship.",
    vi: "Lập trình viên máu lửa - chuyên nghiệp, tham vọng. Mình ship sản phẩm.",
  },
  role: {
    en: "Technical AI Engineer at Quang Cao Viet",
    vi: "Kỹ sư AI Kỹ thuật tại Quảng Cáo Việt",
  },
  background: {
    en: "4th-year Software Engineering student at Saigon University and Cybersoft Academy learner.",
    vi: "Sinh viên năm 4 ngành Kỹ thuật phần mềm tại Đại học Sài Gòn và học viên Cybersoft Academy.",
  },
  contacts: {
    email: "trangtri36012@gmail.com",
    github: "https://github.com/ntdung6868",
    linkedin: "<<PASTE_LINKEDIN_URL>>",
    facebook: "<<PASTE_FACEBOOK_URL>>",
    zalo: "<<PASTE_ZALO_URL>>",
  },
} as const;

export const portfolioNodes: readonly PortfolioNode[] = [
  {
    id: "identity-core",
    section: "home",
    route: "/",
    nodeRole: "identity-core",
    authorship: "personal",
    label: { en: "Tri Dung Core", vi: "Lõi Tri Dũng" },
    eyebrow: { en: "Personal solar system", vi: "Hệ mặt trời cá nhân" },
    summary: {
      en: "A custom identity sun for a builder who ships AI tools, automation, and web products.",
      vi: "Mặt trời nhận diện riêng cho một builder chuyên ship công cụ AI, tự động hóa và sản phẩm web.",
    },
    assetPaths: {
      model: "/models/core/identity-core.glb",
      texture: "/textures/core/identity-core.ktx2",
      poster: "/images/og/home.jpg",
      fallbackImage: "/images/fallback/home.jpg",
    },
    scenePosition: [0, 0, 0],
    sceneScale: 1,
    cameraWaypoint: { position: [0, 2.4, 9], target: [0, 0, 0], fov: 48, durationSeconds: 2.2 },
    visual: {
      kind: "sun-core",
      radius: 1.35,
      primaryColor: "#26F3FF",
      secondaryColor: "#6366F1",
      accentColor: "#A3E635",
      emissiveStrength: 1.8,
      hasAtmosphere: true,
      hasRings: false,
      hasTrail: false,
      shaderPreset: "identity-core",
    },
    tourOrder: 0,
    featured: true,
  },
  {
    id: "about",
    section: "about",
    route: "/about",
    nodeRole: "primary-section",
    authorship: "personal",
    label: { en: "About", vi: "Giới thiệu" },
    eyebrow: { en: "Builder profile", vi: "Hồ sơ builder" },
    summary: {
      en: "Technical AI Engineer, software engineering student, and pragmatic maker focused on useful products.",
      vi: "Kỹ sư AI kỹ thuật, sinh viên kỹ thuật phần mềm và maker thực dụng, tập trung vào sản phẩm hữu ích.",
    },
    assetPaths: {
      model: "/models/sections/about-planet.glb",
      texture: "/textures/sections/about-planet.ktx2",
      poster: "/images/og/about.jpg",
      fallbackImage: "/images/fallback/about.jpg",
    },
    scenePosition: [-4.2, 0.45, 3.1],
    sceneScale: 0.82,
    cameraWaypoint: { position: [-5.9, 1.4, 5.9], target: [-4.2, 0.45, 3.1], fov: 42, durationSeconds: 1.8 },
    visual: {
      kind: "planet",
      radius: 0.72,
      primaryColor: "#41D9FF",
      secondaryColor: "#163B77",
      accentColor: "#FBBF24",
      emissiveStrength: 0.4,
      hasAtmosphere: true,
      hasRings: false,
      hasTrail: false,
      shaderPreset: "ocean-tech",
    },
    tourOrder: 1,
    featured: true,
  },
  {
    id: "skills",
    section: "skills",
    route: "/skills",
    nodeRole: "primary-section",
    authorship: "personal",
    label: { en: "Skills", vi: "Kỹ năng" },
    eyebrow: { en: "Capability clusters", vi: "Cụm năng lực" },
    summary: {
      en: "AI/LLM systems, frontend craft, backend services, DevOps, automation, and CLI tooling.",
      vi: "Hệ thống AI/LLM, frontend, backend, DevOps, tự động hóa và công cụ CLI.",
    },
    assetPaths: {
      model: "/models/sections/skills-cluster.glb",
      texture: "/textures/sections/skills-cluster.ktx2",
      poster: "/images/og/skills.jpg",
      fallbackImage: "/images/fallback/skills.jpg",
    },
    scenePosition: [4.7, 0.9, 2.4],
    sceneScale: 0.92,
    cameraWaypoint: { position: [6.6, 2.1, 4.8], target: [4.7, 0.9, 2.4], fov: 44, durationSeconds: 1.8 },
    visual: {
      kind: "star-cluster",
      radius: 0.95,
      primaryColor: "#6366F1",
      secondaryColor: "#26F3FF",
      accentColor: "#A3E635",
      emissiveStrength: 0.9,
      hasAtmosphere: false,
      hasRings: false,
      hasTrail: true,
      shaderPreset: "data-neon",
    },
    tourOrder: 2,
    featured: true,
  },
  {
    id: "projects-hub",
    section: "projects",
    route: "/projects",
    nodeRole: "primary-section",
    authorship: "personal",
    label: { en: "Projects", vi: "Dự án" },
    eyebrow: { en: "Main builder orbit", vi: "Quỹ đạo sản phẩm chính" },
    summary: {
      en: "Personal products orbit close to the identity core; contributions live honestly in the outer belt.",
      vi: "Sản phẩm cá nhân ở gần lõi nhận diện; đóng góp/fork được tách rõ ở vành đai ngoài.",
    },
    assetPaths: {
      model: "/models/sections/projects-station.glb",
      texture: "/textures/sections/projects-station.ktx2",
      poster: "/images/og/projects.jpg",
      fallbackImage: "/images/fallback/projects.jpg",
    },
    scenePosition: [0, -0.1, 7.1],
    sceneScale: 1,
    cameraWaypoint: { position: [0.7, 1.8, 10.8], target: [0, -0.1, 7.1], fov: 46, durationSeconds: 1.9 },
    visual: {
      kind: "space-station",
      radius: 0.9,
      primaryColor: "#A7F3D0",
      secondaryColor: "#0F172A",
      accentColor: "#26F3FF",
      emissiveStrength: 0.7,
      hasAtmosphere: false,
      hasRings: true,
      hasTrail: false,
      shaderPreset: "station-metal",
    },
    tourOrder: 3,
    featured: true,
  },
  {
    id: "codex-cli-switcher",
    slug: "codex-cli-switcher",
    section: "projects",
    route: "/projects/codex-cli-switcher",
    nodeRole: "personal-project",
    authorship: "personal",
    label: { en: "codex-cli-switcher", vi: "codex-cli-switcher" },
    eyebrow: { en: "Personal npm package", vi: "Gói npm cá nhân" },
    summary: {
      en: "A macOS CLI switcher for OpenAI Codex backends, built for fast context changes while working.",
      vi: "Công cụ CLI trên macOS để đổi backend OpenAI Codex nhanh khi đang làm việc.",
    },
    assetPaths: {
      model: "/models/projects/codex-cli-switcher.glb",
      texture: "/textures/projects/codex-cli-switcher.ktx2",
      poster: "/images/og/projects/codex-cli-switcher.jpg",
      fallbackImage: "/images/fallback/projects/codex-cli-switcher.jpg",
    },
    scenePosition: [-2.8, 0.25, 8.9],
    sceneScale: 0.62,
    cameraWaypoint: { position: [-4.5, 1.35, 11.2], target: [-2.8, 0.25, 8.9], fov: 40, durationSeconds: 1.6 },
    visual: {
      kind: "space-station",
      radius: 0.52,
      primaryColor: "#26F3FF",
      secondaryColor: "#111827",
      accentColor: "#FBBF24",
      emissiveStrength: 0.85,
      hasAtmosphere: false,
      hasRings: true,
      hasTrail: false,
      shaderPreset: "station-metal",
    },
    tourOrder: 4,
    featured: true,
  },
  {
    id: "claude-account-switcher",
    slug: "claude-account-switcher",
    section: "projects",
    route: "/projects/claude-account-switcher",
    nodeRole: "personal-project",
    authorship: "personal",
    label: { en: "claude-account-switcher", vi: "claude-account-switcher" },
    eyebrow: { en: "Personal shell tool", vi: "Công cụ shell cá nhân" },
    summary: {
      en: "A multi-account switcher for Claude Code workflows, optimized for local developer speed.",
      vi: "Công cụ đổi nhiều tài khoản cho Claude Code, tối ưu tốc độ làm việc local của developer.",
    },
    assetPaths: {
      model: "/models/projects/claude-account-switcher.glb",
      texture: "/textures/projects/claude-account-switcher.ktx2",
      poster: "/images/og/projects/claude-account-switcher.jpg",
      fallbackImage: "/images/fallback/projects/claude-account-switcher.jpg",
    },
    scenePosition: [-6.6, 0.8, 6.1],
    sceneScale: 0.56,
    cameraWaypoint: { position: [-8.5, 1.8, 8.4], target: [-6.6, 0.8, 6.1], fov: 40, durationSeconds: 1.6 },
    visual: {
      kind: "space-station",
      radius: 0.48,
      primaryColor: "#6366F1",
      secondaryColor: "#1E1B4B",
      accentColor: "#26F3FF",
      emissiveStrength: 0.8,
      hasAtmosphere: false,
      hasRings: true,
      hasTrail: false,
      shaderPreset: "station-metal",
    },
    featured: true,
  },
  {
    id: "telecloud",
    slug: "telecloud",
    section: "projects",
    route: "/projects/telecloud",
    nodeRole: "personal-project",
    authorship: "personal",
    label: { en: "TeleCloud", vi: "TeleCloud" },
    eyebrow: { en: "Go single-binary cloud storage", vi: "Cloud storage một binary bằng Go" },
    summary: {
      en: "A single-binary cloud storage app that uses Telegram as the backend.",
      vi: "Ứng dụng lưu trữ đám mây một binary, dùng Telegram làm backend.",
    },
    assetPaths: {
      model: "/models/projects/telecloud.glb",
      texture: "/textures/projects/telecloud.ktx2",
      poster: "/images/og/projects/telecloud.jpg",
      fallbackImage: "/images/fallback/projects/telecloud.jpg",
    },
    scenePosition: [3.5, -0.2, 9.4],
    sceneScale: 0.68,
    cameraWaypoint: { position: [5.1, 1.1, 12], target: [3.5, -0.2, 9.4], fov: 41, durationSeconds: 1.6 },
    visual: {
      kind: "planet",
      radius: 0.58,
      primaryColor: "#38BDF8",
      secondaryColor: "#0EA5E9",
      accentColor: "#A7F3D0",
      emissiveStrength: 0.45,
      hasAtmosphere: true,
      hasRings: false,
      hasTrail: true,
      shaderPreset: "ocean-tech",
    },
    tourOrder: 5,
    featured: true,
  },
  {
    id: "ai-chatbot-wordpress",
    slug: "ai-chatbot-plugin-for-wordpress",
    section: "projects",
    route: "/projects/ai-chatbot-plugin-for-wordpress",
    nodeRole: "personal-project",
    authorship: "personal",
    label: { en: "AI Chatbot Plugin", vi: "Plugin AI Chatbot" },
    eyebrow: { en: "WordPress plugin and landing page", vi: "Plugin WordPress và landing page" },
    summary: {
      en: "A PHP WordPress plugin and product landing page for AI chatbot experiences.",
      vi: "Plugin WordPress bằng PHP và landing page sản phẩm cho trải nghiệm chatbot AI.",
    },
    assetPaths: {
      model: "/models/projects/ai-chatbot-wordpress.glb",
      texture: "/textures/projects/ai-chatbot-wordpress.ktx2",
      poster: "/images/og/projects/ai-chatbot-wordpress.jpg",
      fallbackImage: "/images/fallback/projects/ai-chatbot-wordpress.jpg",
    },
    scenePosition: [7, 0.35, 5.2],
    sceneScale: 0.62,
    cameraWaypoint: { position: [9, 1.5, 7.2], target: [7, 0.35, 5.2], fov: 41, durationSeconds: 1.6 },
    visual: {
      kind: "planet",
      radius: 0.54,
      primaryColor: "#22C55E",
      secondaryColor: "#14532D",
      accentColor: "#26F3FF",
      emissiveStrength: 0.45,
      hasAtmosphere: true,
      hasRings: false,
      hasTrail: false,
      shaderPreset: "green-automation",
    },
    featured: true,
  },
  {
    id: "quan-ly-chi-tieu",
    slug: "quan-ly-chi-tieu",
    section: "projects",
    route: "/projects/quan-ly-chi-tieu",
    nodeRole: "personal-project",
    authorship: "personal",
    label: { en: "Expense Tracker", vi: "Quản lý chi tiêu" },
    eyebrow: { en: "Personal finance app", vi: "Ứng dụng tài chính cá nhân" },
    summary: {
      en: "A Vietnamese expense tracking app for practical everyday budgeting.",
      vi: "Ứng dụng quản lý chi tiêu tiếng Việt cho việc theo dõi ngân sách hằng ngày.",
    },
    assetPaths: {
      model: "/models/projects/quan-ly-chi-tieu.glb",
      texture: "/textures/projects/quan-ly-chi-tieu.ktx2",
      poster: "/images/og/projects/quan-ly-chi-tieu.jpg",
      fallbackImage: "/images/fallback/projects/quan-ly-chi-tieu.jpg",
    },
    scenePosition: [8.4, -0.65, 0.2],
    sceneScale: 0.56,
    cameraWaypoint: { position: [10.5, 0.65, 1.8], target: [8.4, -0.65, 0.2], fov: 42, durationSeconds: 1.6 },
    visual: {
      kind: "planet",
      radius: 0.5,
      primaryColor: "#FBBF24",
      secondaryColor: "#064E3B",
      accentColor: "#26F3FF",
      emissiveStrength: 0.35,
      hasAtmosphere: true,
      hasRings: true,
      hasTrail: false,
      shaderPreset: "green-automation",
    },
    featured: true,
  },
  {
    id: "interactiveglobe",
    slug: "interactiveglobe",
    section: "projects",
    route: "/projects/interactiveglobe",
    nodeRole: "personal-project",
    authorship: "personal",
    label: { en: "InteractiveGlobe", vi: "InteractiveGlobe" },
    eyebrow: { en: "First 3D work easter egg", vi: "Easter egg 3D đầu tiên" },
    summary: {
      en: "An earlier 3D experiment preserved as a playful origin point for this cosmos portfolio.",
      vi: "Một thử nghiệm 3D trước đây, được giữ lại như điểm khởi đầu vui của portfolio vũ trụ này.",
    },
    assetPaths: {
      model: "/models/projects/interactiveglobe.glb",
      texture: "/textures/projects/interactiveglobe.ktx2",
      poster: "/images/og/projects/interactiveglobe.jpg",
      fallbackImage: "/images/fallback/projects/interactiveglobe.jpg",
    },
    scenePosition: [-5.1, -0.45, 10.8],
    sceneScale: 0.54,
    cameraWaypoint: { position: [-6.8, 0.9, 13], target: [-5.1, -0.45, 10.8], fov: 42, durationSeconds: 1.6 },
    visual: {
      kind: "planet",
      radius: 0.48,
      primaryColor: "#60A5FA",
      secondaryColor: "#312E81",
      accentColor: "#6366F1",
      emissiveStrength: 0.4,
      hasAtmosphere: true,
      hasRings: false,
      hasTrail: true,
      shaderPreset: "ocean-tech",
    },
    featured: false,
  },
  {
    id: "web-social-comment-scraper",
    slug: "web-social-comment-scraper",
    section: "projects",
    route: "/projects/web-social-comment-scraper",
    nodeRole: "personal-project",
    authorship: "personal",
    label: { en: "Social Comment Scraper", vi: "Công cụ quét bình luận" },
    eyebrow: { en: "React + TypeScript scraper UI", vi: "Giao diện scraper React + TypeScript" },
    summary: {
      en: "A social media scraping tool with a React and TypeScript interface.",
      vi: "Công cụ thu thập dữ liệu mạng xã hội với giao diện React và TypeScript.",
    },
    assetPaths: {
      model: "/models/projects/web-social-comment-scraper.glb",
      texture: "/textures/projects/web-social-comment-scraper.ktx2",
      poster: "/images/og/projects/web-social-comment-scraper.jpg",
      fallbackImage: "/images/fallback/projects/web-social-comment-scraper.jpg",
    },
    scenePosition: [0.2, 1.05, 12.2],
    sceneScale: 0.58,
    cameraWaypoint: { position: [1.7, 2.2, 14.6], target: [0.2, 1.05, 12.2], fov: 41, durationSeconds: 1.6 },
    visual: {
      kind: "space-station",
      radius: 0.52,
      primaryColor: "#818CF8",
      secondaryColor: "#111827",
      accentColor: "#26F3FF",
      emissiveStrength: 0.65,
      hasAtmosphere: false,
      hasRings: true,
      hasTrail: true,
      shaderPreset: "data-neon",
    },
    featured: true,
  },
  {
    id: "experience",
    section: "experience",
    route: "/experience",
    nodeRole: "primary-section",
    authorship: "personal",
    label: { en: "Experience", vi: "Kinh nghiệm" },
    eyebrow: { en: "Work timeline", vi: "Dòng thời gian công việc" },
    summary: {
      en: "AI chatbot delivery, n8n and LLM automation, private internal tooling, and frontend freelance work.",
      vi: "Triển khai chatbot AI, automation n8n + LLM, công cụ nội bộ riêng tư và kinh nghiệm frontend freelance.",
    },
    assetPaths: {
      model: "/models/sections/experience-ringed-planet.glb",
      texture: "/textures/sections/experience-ringed-planet.ktx2",
      poster: "/images/og/experience.jpg",
      fallbackImage: "/images/fallback/experience.jpg",
    },
    scenePosition: [-7.3, 1.1, -2.4],
    sceneScale: 0.86,
    cameraWaypoint: { position: [-9.7, 2.3, -0.2], target: [-7.3, 1.1, -2.4], fov: 43, durationSeconds: 1.9 },
    visual: {
      kind: "planet",
      radius: 0.76,
      primaryColor: "#FBBF24",
      secondaryColor: "#5B21B6",
      accentColor: "#26F3FF",
      emissiveStrength: 0.35,
      hasAtmosphere: true,
      hasRings: true,
      hasTrail: false,
      shaderPreset: "data-neon",
    },
    tourOrder: 6,
    featured: true,
  },
  {
    id: "blog",
    section: "blog",
    route: "/blog",
    nodeRole: "primary-section",
    authorship: "personal",
    label: { en: "Blog", vi: "Bài viết" },
    eyebrow: { en: "Static MDX knowledge field", vi: "Vùng kiến thức MDX tĩnh" },
    summary: {
      en: "Six cornerstone posts launch as static MDX/Markdown, reusing the proven gray-matter + marked pipeline.",
      vi: "Sáu bài cornerstone ra mắt dưới dạng MDX/Markdown tĩnh, tái dùng pipeline gray-matter + marked đã ổn định.",
    },
    assetPaths: {
      model: "/models/sections/blog-comet-field.glb",
      texture: "/textures/sections/blog-comet-field.ktx2",
      poster: "/images/og/blog.jpg",
      fallbackImage: "/images/fallback/blog.jpg",
    },
    scenePosition: [6.1, -0.45, -5.4],
    sceneScale: 0.8,
    cameraWaypoint: { position: [8.5, 0.9, -3.4], target: [6.1, -0.45, -5.4], fov: 44, durationSeconds: 1.8 },
    visual: {
      kind: "comet-field",
      radius: 0.7,
      primaryColor: "#C084FC",
      secondaryColor: "#1E1B4B",
      accentColor: "#6366F1",
      emissiveStrength: 0.65,
      hasAtmosphere: false,
      hasRings: false,
      hasTrail: true,
      shaderPreset: "violet-blog",
    },
    tourOrder: 7,
    featured: true,
  },
  {
    id: "contact",
    section: "contact",
    route: "/contact",
    nodeRole: "primary-section",
    authorship: "personal",
    label: { en: "Contact", vi: "Liên hệ" },
    eyebrow: { en: "Signal beacon", vi: "Đèn tín hiệu" },
    summary: {
      en: "Email, GitHub, LinkedIn, Facebook, and Zalo links. No contact form in v1.",
      vi: "Email, GitHub, LinkedIn, Facebook và Zalo. V1 không có form liên hệ.",
    },
    assetPaths: {
      model: "/models/sections/contact-beacon.glb",
      texture: "/textures/sections/contact-beacon.ktx2",
      poster: "/images/og/contact.jpg",
      fallbackImage: "/images/fallback/contact.jpg",
    },
    scenePosition: [0.1, 2.35, -8.3],
    sceneScale: 0.82,
    cameraWaypoint: { position: [1.4, 3.4, -5.5], target: [0.1, 2.35, -8.3], fov: 43, durationSeconds: 1.8 },
    visual: {
      kind: "beacon",
      radius: 0.62,
      primaryColor: "#26F3FF",
      secondaryColor: "#020617",
      accentColor: "#6366F1",
      emissiveStrength: 1.25,
      hasAtmosphere: true,
      hasRings: false,
      hasTrail: true,
      shaderPreset: "contact-beacon",
    },
    tourOrder: 8,
    featured: true,
  },
  {
    id: "9router",
    slug: "9router",
    section: "projects",
    route: "/projects/9router",
    nodeRole: "contribution",
    authorship: "contribution",
    label: { en: "9router", vi: "9router" },
    eyebrow: { en: "Contribution / active fork work", vi: "Đóng góp / fork đang làm" },
    summary: {
      en: "Contributions to a multi-provider AI coding router. Presented honestly as contribution work.",
      vi: "Đóng góp cho router AI coding đa nhà cung cấp. Trình bày rõ là phần đóng góp.",
    },
    assetPaths: {
      model: "/models/contributions/9router-asteroid.glb",
      texture: "/textures/contributions/9router-asteroid.ktx2",
      poster: "/images/og/projects/9router.jpg",
      fallbackImage: "/images/fallback/projects/9router.jpg",
    },
    scenePosition: [14.5, 0.2, -8.2],
    sceneScale: 0.44,
    cameraWaypoint: { position: [16.6, 1.25, -6.4], target: [14.5, 0.2, -8.2], fov: 41, durationSeconds: 1.7 },
    visual: {
      kind: "asteroid",
      radius: 0.44,
      primaryColor: "#64748B",
      secondaryColor: "#0F172A",
      accentColor: "#26F3FF",
      emissiveStrength: 0.35,
      hasAtmosphere: false,
      hasRings: false,
      hasTrail: true,
      shaderPreset: "asteroid-contribution",
    },
    featured: false,
  },
  {
    id: "cliproxyapi",
    slug: "cliproxyapi",
    section: "projects",
    route: "/projects/cliproxyapi",
    nodeRole: "contribution",
    authorship: "contribution",
    label: { en: "CLIProxyAPI", vi: "CLIProxyAPI" },
    eyebrow: { en: "Contribution / active fork work", vi: "Đóng góp / fork đang làm" },
    summary: {
      en: "Contributions to a multi-CLI OpenAI-compatible proxy. Not marketed as an original personal product.",
      vi: "Đóng góp cho proxy tương thích OpenAI đa CLI. Không quảng bá như sản phẩm cá nhân gốc.",
    },
    assetPaths: {
      model: "/models/contributions/cliproxyapi-asteroid.glb",
      texture: "/textures/contributions/cliproxyapi-asteroid.ktx2",
      poster: "/images/og/projects/cliproxyapi.jpg",
      fallbackImage: "/images/fallback/projects/cliproxyapi.jpg",
    },
    scenePosition: [-15.2, 0.9, -9.1],
    sceneScale: 0.44,
    cameraWaypoint: { position: [-17.1, 1.9, -7.2], target: [-15.2, 0.9, -9.1], fov: 41, durationSeconds: 1.7 },
    visual: {
      kind: "asteroid",
      radius: 0.44,
      primaryColor: "#64748B",
      secondaryColor: "#020617",
      accentColor: "#6366F1",
      emissiveStrength: 0.35,
      hasAtmosphere: false,
      hasRings: false,
      hasTrail: true,
      shaderPreset: "asteroid-contribution",
    },
    featured: false,
  },
];

export const routeFocusMap = Object.fromEntries(
  portfolioNodes.map((node) => [node.route, node.id]),
) as Record<string, string>;

export const defaultTourPath = portfolioNodes
  .filter((node) => typeof node.tourOrder === "number")
  .sort((a, b) => (a.tourOrder ?? 0) - (b.tourOrder ?? 0))
  .map((node) => node.id);

export const projectNodeIds = portfolioNodes
  .filter((node) => node.section === "projects" && node.nodeRole !== "primary-section")
  .map((node) => node.id);

export const contributionNodeIds = portfolioNodes
  .filter((node) => node.authorship === "contribution")
  .map((node) => node.id);
