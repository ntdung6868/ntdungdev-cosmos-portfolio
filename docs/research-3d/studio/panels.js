import { projects } from "../../../lib/projects.ts";
const $ = (id) => document.getElementById(id);
// Private projects run only as simulations here. Keep deployed product URLs
// out of every consumer of this view model, including the flight HUD.
export const list = [1, 0, 2, 3, 4, 5].map((i) => {
  const {
    links: { github, npm },
    ...project
  } = projects[i];
  return { ...project, links: { github, npm } };
});
export const titles = [
  "cxsw",
  "CLIProxyAPI",
  "csw",
  "9router",
  "AI Chatbot",
  "Social data",
];
export const summaries = [
  "Switch the Codex CLI between three backends with one macOS command.",
  "Connect Gemini, Codex, Claude Code and Qwen through one local gateway.",
  "Switch between Claude Code profiles on the same computer.",
  "Connect multiple coding assistants to a local router with automatic fallback.",
  "Add an AI chat widget to a WordPress site with a single script.",
  "Turn social comments into structured data you can search and export.",
];
// The implementation notes come from content/work. Contributor entries
// describe project behavior without taking credit for a specific feature.
const cases = [
  {
    entry: "Native Gate",
    tech: "macOS · Python · zsh · SQLite",
    problem:
      "Codex can run through a ChatGPT subscription or a local service. Editing the same configuration file by hand each time puts project settings and plugin entries at risk.",
    approach:
      "I built cxsw to change only the block it owns in the Codex configuration. The three routes are native ChatGPT, CLIProxyAPI and 9router. Comments and settings outside that block stay in place.",
    heading: "When a switch has to wait",
    detail:
      "If the desktop app or an interactive Codex session is still open, cxsw stops the switch. Its diagnostics can also check backend availability and spot mismatches between plugins and their marketplaces.",
  },
  {
    entry: "Frost Gate",
    tech: "Python · HTTP · OAuth",
    problem:
      "Each coding assistant has its own request format and sign-in process. A team using several providers would otherwise need to maintain a separate integration for every combination.",
    approach:
      "I contribute to CLIProxyAPI, an open-source gateway that accepts requests in OpenAI, Gemini and Claude formats. A local HTTP service connects those requests to Gemini CLI, Codex, Claude Code or Qwen.",
    heading: "Choosing a backend",
    detail:
      "The gateway groups connected accounts by provider and checks backend health before routing a request. Clients keep one integration as the available providers change.",
  },
  {
    entry: "Profile Vault",
    tech: "Shell · Python · jq · OAuth",
    problem:
      "Developers working across organizations on one computer need to know which profile is active. They also need to find earlier conversations after a switch.",
    approach:
      "I built csw around named profiles. Each keeps the Claude Code account and its organization together, so the native status screen can confirm the active workspace.",
    heading: "Returning to a conversation",
    detail:
      "When older conversations disappear from the project list, csw can rebuild that list from local transcripts. The tool supports macOS, Linux and Windows. I publish it on npm as claude-cli-switcher.",
  },
  {
    entry: "Relay Core",
    tech: "JavaScript · Node.js · HTTP",
    problem:
      "A coding session can stall when a model provider reaches its quota. Changing the provider in every editor makes an interruption harder to recover from.",
    approach:
      "I contribute to 9router, an open-source local proxy. Claude Code, Codex, Cursor, Cline and Copilot can each use its OpenAI-compatible endpoint.",
    heading: "What happens on failure",
    detail:
      "The router first sends a request to the chosen provider. If that provider is unavailable or reaches a limit, the router can try the next available one. The editor keeps using the same address.",
  },
  {
    entry: "Echo Tree",
    tech: "WordPress · JavaScript · Shadow DOM",
    problem:
      "A visitor reading a product page should be able to ask a question without losing their place. The site owner also needs the widget to work alongside an existing WordPress theme.",
    approach:
      "I built the product landing page and a chat launcher that loads through one asynchronous script. The widget uses Shadow DOM to keep its styles separate from the host page.",
    heading: "From question to reply",
    detail:
      "The chatbot draws on the site’s own content and steers questions back to that subject. A server-side endpoint handles the model connection and streams the reply to the widget as it arrives.",
  },
  {
    entry: "Launch Dock",
    tech: "React · TypeScript · Data processing",
    problem:
      "Social posts can contain many pages of comments and deeply nested replies. The fields vary across responses, which makes comparing or exporting the results difficult.",
    approach:
      "I built a React console where an operator can start a collection, monitor progress and review the comments. The backend follows pagination and backs off before retrying interrupted requests.",
    heading: "Making the export useful",
    detail:
      "I map the different response formats into a single record structure. The same collection can then power search in the console and a structured export for further analysis.",
  },
];
const icon = '<svg aria-hidden="true"><use href="#external"/></svg>',
  arrow = '<svg aria-hidden="true"><use href="#next"/></svg>';
const link = (href, text, style = "action") =>
  `<a href="${href}" class="${style}" target="_blank" rel="noopener noreferrer" aria-label="${text} (opens in a new tab)">${text}${icon}</a>`;
const mail = "ntdungdev73@gmail.com";
const github = "https://github.com/ntdung6868";
const npm = "https://www.npmjs.com/~ntdung6868";
const cv =
  '<a href="./Tri-Dung-Nguyen-CV.pdf" class="action" download>Download CV (PDF) <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg></a>';
const number = (i) => String(i + 1).padStart(2, "0");
const title = (text) => `<h2 tabindex="-1" id="panelTitle">${text}</h2>`;
const role = (project) =>
  project.role === "contributor" ? "Contributor" : "Author";
const block = (heading, body) =>
  `<div class="profile-block"><h3>${heading}</h3>${body}</div>`;
const button = (id, text, style = "action") =>
  `<button class="${style}" data-panel="${id}">${text}</button>`;

function about() {
  return `${title("About me")}
    <p class="profile-role">Full-stack engineer · AI &amp; automation</p>
    <p class="desc">I’m Tri Dung Nguyen. I build tools for developers and web applications for businesses. My work spans the interface people use, the services behind it and the workflows that keep it running.</p>
    <div class="actions">${button("work", "My projects " + arrow, "primary")}${cv}</div>
    ${block(
      "What I do best",
      `<p>I turn repeated tasks into tools people can operate themselves. I’ve built a one-command switch for coding assistants and a browser console that lets teams collect, review and export social comments.</p>
    <p>For client sites, I connect WordPress, customer dashboards and n8n workflows. I also build embedded chat widgets that answer questions using the site’s own content.</p>`,
    )}
    ${block(
      "Experience",
      `<ol class="profile-history">
      <li><span>2023 – present</span><h4>Independent engineering &amp; open source</h4>
      <p>I published cxsw and csw on npm and contribute to the AI routing projects CLIProxyAPI and 9router.</p></li>
      <li><span>2021 – 2023</span><h4>Full-stack client projects</h4>
      <p>I built a React data collection app and a WordPress chatbot product with an embeddable widget.</p></li>
      <li><span>2019 – 2021</span><h4>WordPress &amp; web development</h4>
      <p>I delivered custom themes, plugins, payment flows and marketing automation for clients.</p></li>
    </ol>`,
    )}
    ${block(
      "Skills",
      `<dl class="profile-skills">
      <dt>Interfaces</dt><dd>TypeScript, React, Next.js, Three.js</dd>
      <dt>Services</dt><dd>Node.js, Go, Python, REST APIs</dd>
      <dt>Data &amp; tools</dt><dd>PostgreSQL, SQLite, Prisma, Docker</dd>
      <dt>Automation</dt><dd>n8n, webhooks, WordPress, PHP</dd>
    </dl>`,
    )}
    ${block("Education", "<p>B.Eng. in Computer Science · Vietnam · 2022</p>")}
    <div class="actions">${button("contact", "Get in touch " + arrow, "primary")}${link(github, "GitHub")}${link(npm, "npm")}</div>`;
}
function contact() {
  return `${title("Get in touch")}
    <p class="desc">Have a project in mind? Tell me what you’re building, who it’s for and where you need help.</p>
    <a href="mailto:${mail}" class="profile-email"><span id="address">${mail}</span>${icon}</a>
    <div class="actions"><button id="copy" class="primary" aria-live="polite">Copy email</button>${cv}</div>
    <p id="copyHint" role="status"></p>
    ${block(
      "Projects &amp; collaboration",
      `<p>I work on developer tools, AI integrations, WordPress sites and business automation. For open-source questions, include the project name and what you’re trying to do.</p>
    <div class="actions">${button("work", "View projects " + arrow)}${button("about", "About me")}</div>`,
    )}
    ${block("Public profiles", `<div class="actions">${link(github, "GitHub · ntdung6868")}${link(npm, "npm · ntdung6868")}</div>`)}`;
}

function detail(i, current) {
  const project = list[i],
    story = cases[i];
  const { github: repo, npm: pkg } = project.links;
  const live = document.body.dataset.ready !== "stills";
  const visit = live
    ? `<div class="actions profile-visit">
    <button class="primary" data-demo="${i}">Try interactive demo ${arrow}</button>
    <button class="action" data-planet="${i}">${current ? "Back to world" : "Land on planet"} ${arrow}</button>
    </div><p class="profile-hint">Enter ${story.entry} to try a local simulation in this portfolio.</p>`
    : '<p class="profile-hint">The interactive demo needs WebGL. The full case study is available below.</p>';
  return `<p class="profile-role">${number(i)} / 06 &nbsp; · &nbsp; ${role(project)} &nbsp; · &nbsp; ${project.language}</p>
    ${title(project.title)}
    <p class="desc">${summaries[i]}</p>
    ${visit}
    ${block("The problem", `<p>${story.problem}</p>`)}
    ${block("How it works", `<p>${story.approach}</p>`)}
    ${block(story.heading, `<p>${story.detail}</p>`)}
    ${block("Technology", `<p>${story.tech}</p>`)}
    ${repo ? block("Project links", `<div class="actions">${link(repo, "GitHub repository")}${pkg ? link(pkg, "npm package") : ""}</div>`) : ""}
    <div class="profile-next">${button("work", "All projects")}<button class="action" data-detail="${(i + 1) % list.length}">Next · ${titles[(i + 1) % list.length]} ${arrow}</button></div>`;
}
export function panels(state, go, halt, paint, visit) {
  const panel = $("panel"),
    page = $("page");
  const worldButtons = titles.map((title, i) => {
    const b = document.createElement("button");
    b.innerHTML = "<span>" + number(i) + "</span>";
    b.querySelector("span").dataset.world = title;
    b.setAttribute("aria-label", "Land on " + title);
    b.addEventListener("click", () => {
      visit(i);
    });
    $("worlds").appendChild(b);
    return b;
  });
  function select(i) {
    i = (i + list.length) % list.length;
    state.index = i;
    worldButtons.forEach((el, j) => el.setAttribute("aria-pressed", i === j));
    $("ordinal").textContent = number(i) + " / 06";
    $("workName").textContent = titles[i];
    $("workIntro").textContent = summaries[i];
    if (state.motion)
      $("story").animate(
        [
          { opacity: 0, transform: "translateY(16px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 500, easing: "cubic-bezier(.22,.9,.3,1)" },
      );
    paint();
  }
  const row = (text, data, j) =>
    `<button class="row" ${data} style="--i:${j}"><small>${number(j)}</small>${text}${arrow}</button>`;

  function show(which, i = 0) {
    halt();
    let content;
    if (which === "menu") {
      content =
        title("Menu") +
        ["Planets", "Work", "About", "Contact"]
          .filter((item) => !state.journey || item !== "Planets")
          .map((item, j) => row(item, `data-panel="${item.toLowerCase()}"`, j))
          .join("") +
        link(github, "GitHub", "row");
    } else if (which === "about") content = about();
    else if (which === "contact") content = contact();
    else if (which === "detail") content = detail(i, state.journey?.id === i);
    else {
      content =
        title("Selected work") +
        list
          .map((project, j) =>
            row(
              `<span>${project.title}<em>${role(project)} · ${project.language}</em></span>`,
              `data-detail="${j}"`,
              j,
            ),
          )
          .join("");
    }
    const head =
      which === "detail"
        ? button("work", "← All projects", "action kicker")
        : '<p class="label"><b></b> Tri Dung Nguyen</p>';
    page.dataset.view = which;
    page.innerHTML = `<div class="profile-head">${head}</div><div class="profile-body">${content}</div>`;
    if (!panel.open) panel.showModal();
    panel.scrollTop = page.scrollTop = 0;
    $("panelTitle").focus({ preventScroll: true });
    if (state.motion)
      page.lastElementChild.animate(
        [
          { opacity: 0, transform: "translateY(10px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 270, easing: "ease-out" },
      );
  }

  async function copyEmail(el) {
    try {
      await navigator.clipboard.writeText(mail);
      if (el.isConnected) {
        el.textContent = "Copied ✓";
        $("copyHint").textContent = "";
      }
    } catch {
      if (!el.isConnected) return;
      el.textContent = "Copy email";
      const selection = window.getSelection();
      selection?.selectAllChildren($("address"));
      $("copyHint").textContent =
        "Use your device’s Copy command on the email address above.";
    }
  }
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el) return;
    const { panel: target, detail, planet, demo } = el.dataset;
    if (target === "planets") {
      panel.close();
      if (!state.journey) $("system").click();
    } else if (target) show(target);
    else if (detail !== undefined) show("detail", +detail);
    else if (
      page.contains(el) &&
      (planet !== undefined || demo !== undefined)
    ) {
      panel.close();
      if (demo !== undefined) visit(+demo, true);
      else visit(+planet);
    } else if (el.id === "copy") copyEmail(el);
  });
  $("close").onclick = () => panel.close();
  panel.onclick = (e) => {
    if (e.target === panel && e.clientX < panel.getBoundingClientRect().left)
      panel.close();
  };
  $("prev").onclick = () => select(state.index - 1);
  $("nextWork").onclick = () => select(state.index + 1);
  $("details").onclick = () => visit(state.index);
  return { select, show };
}
