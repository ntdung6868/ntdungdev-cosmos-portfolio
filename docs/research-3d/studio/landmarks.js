// The three stops in each world follow its flight.sites order. Source: content/work/*.md.
export const chapters = [
  [
    [
      "Native ChatGPT",
      "A switch that leaves your work intact",
      "The native route uses your ChatGPT subscription. On macOS, cxsw changes only the section it manages in the Codex configuration. Your projects, plugins and comments stay in place.",
      "Codex CLI  /  macOS",
    ],
    [
      "CLIProxyAPI",
      "A local route for Codex",
      "One command sends Codex requests to CLIProxyAPI. Before switching, cxsw checks whether the desktop app or an interactive session is still using the previous configuration.",
      "cxsw use cliproxy",
    ],
    [
      "9Router",
      "Check the route before you start",
      "The third route connects Codex to 9Router. The diagnostic tools check backend availability and flag mismatches between plugins and their marketplaces.",
      "Python  /  SQLite  /  zsh",
    ],
  ],
  [
    [
      "One local API",
      "Four clients, one gateway",
      "CLIProxyAPI connects Gemini CLI, Codex, Claude Code and Qwen through a single local service. I contribute to this upstream project.",
      "Python  /  HTTP",
    ],
    [
      "Request routing",
      "Find a healthy backend",
      "A client can send requests in the OpenAI, Gemini or Claude format. The gateway checks the available backends before routing the request to a provider.",
      "OpenAI  /  Gemini  /  Claude",
    ],
    [
      "Account pool",
      "Keep accounts organized",
      "Each provider can have several connected accounts. The gateway keeps track of their status so it can identify which ones are available to serve requests.",
      "OAuth  /  Account pool",
    ],
  ],
  [
    [
      "Profile storage",
      "Keep each workspace distinct",
      "Claude Code profiles keep the account and organization together. I built csw so a developer can work across organizations on a single machine.",
      "macOS  /  Linux  /  Windows",
    ],
    [
      "Profile switch",
      "Know which profile is active",
      "Choose a named profile with one command. The native /status screen then shows the email and organization for the selected account.",
      "csw use work",
    ],
    [
      "Conversation history",
      "Pick up the thread",
      "After a profile switch, csw can rebuild the project index from local transcripts. Previous conversations become visible again so work can resume.",
      "Shell  /  Python  /  jq",
    ],
  ],
  [
    [
      "The local router",
      "One address for many models",
      "9router provides a local endpoint that speaks the OpenAI API format. I contribute to this upstream project, which routes requests to the chosen model provider.",
      "JavaScript  /  Local proxy",
    ],
    [
      "Client setup",
      "Bring your own editor",
      "Claude Code, Codex, Cursor, Cline and Copilot can share the same local endpoint. Each client needs only a small, reversible configuration change.",
      "5 coding clients  /  1 endpoint",
    ],
    [
      "Automatic fallback",
      "Keep a session moving",
      "If a provider becomes unavailable or reaches its quota, 9router can send the request to the next available provider. The client keeps using the same address.",
      "Provider health  /  Fallback",
    ],
  ],
  [
    [
      "The widget",
      "A conversation on the page",
      "A single asynchronous script adds the chat launcher to a WordPress site. Visitors can ask a question while continuing to read the page.",
      "WordPress  /  JavaScript",
    ],
    [
      "Site knowledge",
      "Answers grounded in the site",
      "The assistant uses the website’s own content to answer visitors. Topic constraints help it stay within the scope of that site.",
      "Site content  /  Topic controls",
    ],
    [
      "Response stream",
      "See the reply as it arrives",
      "The backend relays the model response in small pieces. The widget displays the text as it arrives, and Shadow DOM keeps its styling separate from the host page.",
      "Streaming  /  Shadow DOM",
    ],
  ],
  [
    [
      "Job console",
      "Start a collection from the browser",
      "The React console lets an operator start a job for a social post, track progress and review the comments as they arrive.",
      "React  /  TypeScript",
    ],
    [
      "Collection pipeline",
      "Follow every page",
      "The backend follows pagination and retries interrupted requests. A temporary service limit pauses the work before the next attempt.",
      "Pagination  /  Retry queue",
    ],
    [
      "Data export",
      "From nested comments to clean records",
      "Social platforms return different fields and nested replies. The pipeline maps them into a common structure that can be searched, exported and analyzed.",
      "Normalization  /  Export",
    ],
  ],
];
