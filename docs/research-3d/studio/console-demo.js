// Offline exhibits. Every change is local to this single mounting of the screen.
// User input is read only by the chat and search controls, always as plain text.
const icons = {
  restart: "M3 10a9 9 0 1 1 2 8M3 3v7h7",
  run: "M4 12h16m-6-6 6 6-6 6",
  check: "m4 12 5 5L20 6",
  chat: "M3 4h18v13H9l-6 4zM7 9h10M7 13h6",
  stack: "m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5",
  route: "M3 18h5l8-12h5M3 6h5l2.3 3.5M14 15l2 3h5M18 3l3 3-3 3m0 6 3 3-3 3",
  terminal: "m4 6 6 6-6 6m8 0h9",
  account: "M12 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8M4 21v-2a8 6 0 0 1 16 0v2",
  network: "M3 3h18v6H3zM3 15h18v6H3zM7 6h2m-2 12h2M12 9v6",
};
const icon = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
const button = (text, attr = "") =>
  `<button type="button" ${attr}>${text}</button>`;
const caption = (title) => `<div class="dmCap">${title}</div>`;
const choice = (key, title, values, selected) =>
  `<div class="dmField">${caption(title)}<div class="dmGroup" role="group" aria-label="${title}" data-group="${key}">${values.map((v, i) => button(v, `data-choice="${i}" aria-pressed="${selected === i}"`)).join("")}</div></div>`;
const field = (key, title, values, selected) =>
  `<label class="dmField">${caption(title)}<select data-select="${key}">${values.map((v, i) => `<option value="${i}" ${selected === i ? "selected" : ""}>${v}</option>`).join("")}</select></label>`;
const readout = (label, value) =>
  `<div class="dmRead"><span>${label}</span><strong>${value}</strong></div>`;
const badge = (txt, on = true) =>
  `<span class="dmTag ${on ? "" : "muted"}">${txt}</span>`;
const main = (txt) =>
  button(
    `<span>${txt}</span>${icon("run")}`,
    'class="dmMain" data-demo-action',
  );
const report = (action, extra = "") =>
  `<div class="dmControls">${main(action)}${extra}</div><div class="dmStatus" data-demo-result role="status" aria-live="polite"></div>`;
const panels = (left, right) =>
  `<div class="dmSplit"><div class="dmLeft">${left}</div><div class="dmRight">${right}</div></div>`;
const label = (key, text, on = false) =>
  `<label class="dmToggle"><input type="checkbox" data-toggle="${key}" ${on ? "checked" : ""}><span>${text}</span></label>`;
const names = [
  "Codex switcher",
  "CLIProxyAPI",
  "Claude profiles",
  "9router",
  "Site assistant",
  "Comment explorer",
];
const symbols = ["terminal", "network", "account", "route", "chat", "stack"];

export function mountDemo(root, worldId, siteId) {
  const world = Number(worldId),
    site = Number(siteId);
  const screens = [codex, gateway, profiles, router, widget, comments];
  if (!screens[world] || ![0, 1, 2].includes(site))
    throw new RangeError("Unknown exhibit");
  const lifetime = new AbortController();
  const signal = lifetime.signal;
  let timers = new Set();
  function clear() {
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
  }
  function defer(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  }
  root.innerHTML = `<div class="dmBar"><div class="dmBrand">${icon(symbols[world])}${names[world]}</div><span class="dmOffline">Local sandbox</span>${button(icon("restart") + "Reset", 'data-demo-reset aria-label="Reset demo"')}</div><div class="dmContent"></div>`;
  const el = (selector) => root.querySelector(selector);
  const body = el(".dmContent");
  const put = (html) => {
    body.innerHTML = html;
  };
  const status = (text, kind = "") => {
    const out = el("[data-demo-result]");
    out.dataset.phase = kind;
    out.textContent = text;
  };
  const action = (text) => {
    el("[data-demo-action] span").textContent = text;
  };
  const api = {
    site,
    put,
    el,
    status,
    action,
    defer,
    clear,
    reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
  let controller;
  const render = () => {
    clear();
    controller = screens[world](api);
  };
  render();
  const listen = (type, fn) => root.addEventListener(type, fn, { signal });
  // Keep player shortcuts out of the app without taking over the browser's
  // text editing, keyboard activation, scroll or dialog dismissal.
  for (const type of [
    "keydown",
    "keyup",
    "pointerdown",
    "pointerup",
    "pointermove",
    "wheel",
    "touchstart",
    "touchmove",
    "touchend",
    "dblclick",
  ])
    listen(type, (e) => {
      if (e.key !== "Escape") e.stopPropagation();
    });
  listen("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("button");
    if (!b || b.disabled || !root.contains(b)) return;
    if (b.hasAttribute("data-demo-reset")) {
      render();
      return;
    }
    if (b.hasAttribute("data-demo-action")) {
      controller.run();
      return;
    }
    if (b.dataset.choice !== undefined) {
      const group = b.closest("[data-group]");
      for (const item of group.children)
        item.setAttribute("aria-pressed", String(item === b));
      controller.set(group.dataset.group, Number(b.dataset.choice));
    } else if (b.dataset.cmd)
      controller.set(b.dataset.cmd, Number(b.dataset.arg || 0));
  });
  listen("input", (e) => {
    if (e.target.dataset.text)
      controller.set(e.target.dataset.text, e.target.value);
  });
  listen("change", (e) => {
    if (e.target.dataset.select)
      controller.set(e.target.dataset.select, Number(e.target.value));
    if (e.target.dataset.toggle)
      controller.set(e.target.dataset.toggle, e.target.checked);
  });
  listen("submit", (e) => {
    e.preventDefault();
    e.stopPropagation();
    controller.run();
  });
  return () => {
    lifetime.abort();
    clear();
    root.replaceChildren();
  };
}

function codex({ site, put, el, status, action }) {
  const routes = ["Native", "CLIProxyAPI", "9Router"];
  const args = ["native", "cliproxy", "9router"];
  let target = site,
    current = site === 0 ? 1 : 0,
    open = site === 1,
    check = site === 2;
  put(
    panels(
      choice("backend", "Destination", routes, target) +
        `<div class="dmPrompt"><span>$</span> <code></code></div>` +
        label("open", "Simulate a running session", open) +
        label("check", "Run checks before switching", check),
      caption("Sample configuration") +
        `<div class="dmEditor"></div><div class="dmLine"></div>`,
    ) + report("Switch route"),
  );
  function preview() {
    const changed = current !== target;
    el(".dmPrompt code").textContent = "cxsw use " + args[target];
    el(".dmEditor").innerHTML =
      `<small># Kept in place</small><div>project = "orbit"</div><div>plugins = ["theme"]</div><small># Managed by cxsw</small><div class="${changed ? "dmRemoved" : ""}">${changed ? "− " : ""}route = "${args[current]}"</div>${changed ? `<div class="dmAdded">+ route = "${args[target]}"</div>` : ""}`;
    el(".dmLine").innerHTML = readout("Active route", routes[current]);
    action(open ? "Try switch" : check ? "Check & switch" : "Switch route");
    status(
      open
        ? "A sample session is running. Try switching to test the safety check."
        : changed
          ? "Only the highlighted line will change."
          : "This route is active. Choose a different destination.",
    );
  }
  preview();
  return {
    set(key, value) {
      if (key === "backend") target = value;
      if (key === "open") open = value;
      if (key === "check") check = value;
      preview();
    },
    run() {
      if (open) {
        status(
          "Switch blocked. Turn off the simulated running session to continue. Your sample configuration is unchanged.",
          "warn",
        );
        return;
      }
      if (target === current) {
        status("Already using " + routes[current] + ". No changes made.");
        return;
      }
      const old = current;
      current = target;
      preview();
      status(
        (check ? "Route available. Plugin checks passed. " : "") +
          routes[old] +
          " → " +
          routes[current] +
          ". Project and plugins preserved.",
        "ok",
      );
    },
  };
}

function gateway({ site, put, el, status, action }) {
  const clients = ["Gemini CLI", "Codex", "Claude Code", "Qwen"];
  const formats = ["OpenAI", "Gemini", "Claude"];
  let client = [1, 0, 2][site],
    format = site,
    seq = 0;
  const pools = clients.map((_, i) => [
    site === 1 && i === client ? 0 : 3,
    site === 2 && i === client ? 1 : 4,
  ]);
  if (site === 2) pools[client][0] = 1;
  put(
    panels(
      field("client", "Coding client", clients, client) +
        choice("format", "Request format", formats, format) +
        `<div class="dmHost">${icon("network")}<code>127.0.0.1:8317/v1</code></div>`,
      caption("Simulated account pool") +
        `<div class="dmPool"></div><div class="dmLine"></div>`,
    ) +
      report(
        "Send sample",
        button("Restore credits", 'data-cmd="renew" class="dmAlt"'),
      ),
  );
  function paint(selected = -1) {
    const credits = pools[client];
    el(".dmPool").innerHTML = credits
      .map(
        (n, i) =>
          `<div class="dmQuota ${selected === i ? "on" : ""}"><div><strong>${clients[client]} · ${"AB"[i]}</strong>${badge(n ? n + " left" : "Empty", n > 0)}</div><div class="dmMeter"><i style="width:${n * 25}%"></i></div></div>`,
      )
      .join("");
    el(".dmLine").innerHTML =
      readout("Completed", String(seq).padStart(2, "0")) +
      readout("Format", formats[format]);
    action(credits.some(Boolean) ? "Send sample" : "Check availability");
  }
  paint();
  status(
    [
      "Try different clients through one sample gateway.",
      "The first account is unavailable. Send a sample to find a healthy route.",
      "Two sample accounts have one credit each. Send two requests to see the handoff.",
    ][site],
  );
  return {
    set(key, value) {
      if (key === "client") client = value;
      if (key === "format") format = value;
      if (key === "renew") pools[client] = [4, 4];
      paint();
      status(
        key === "renew"
          ? "Both accounts have four sample credits."
          : formats[format] + " request ready for " + clients[client] + ".",
      );
    },
    run() {
      const bucket = pools[client].findIndex((v) => v > 0);
      if (bucket < 0) {
        status(
          "No available credits. Restore the sample credits or choose another client.",
          "warn",
        );
        return;
      }
      pools[client][bucket]--;
      seq++;
      paint(bucket);
      status(
        "#" +
          seq +
          " · " +
          formats[format] +
          " → " +
          clients[client] +
          " · " +
          (bucket
            ? "A skipped. B handled the request."
            : "A handled the request."),
        "ok",
      );
    },
  };
}

function profiles({ site, put, el, status, action }) {
  const people = [
    {
      name: "Personal",
      org: "Independent",
      email: "linh@example.test",
      logs: ["Garden notes", "Night sky study"],
    },
    {
      name: "Work",
      org: "Orbit Studio",
      email: "linh@orbit.example",
      logs: ["Desktop interface", "Gateway tests", "Deployment notes"],
    },
    {
      name: "Lab",
      org: "Signal Lab",
      email: "linh@signal.example",
      logs: ["Orbit simulation", "Telemetry review"],
    },
  ];
  let active = site === 2 ? 1 : 0,
    selected = site === 0 ? 2 : 1;
  const visible = [true, site !== 2, true];
  put(
    panels(
      caption("Sample workspaces") +
        `<div class="dmAccounts" data-group="profile" role="group" aria-label="Sample workspaces">${people.map((p, i) => button(`<span class="dmAvatar">${p.name[0]}</span><span>${p.name}<small>${p.org}</small></span><i></i>`, `data-choice="${i}" aria-pressed="${i === selected}"`)).join("")}</div>`,
      `<div class="dmIdentity"></div>`,
    ) +
      report(
        "Switch profile",
        button("Rebuild index", 'class="dmAlt" data-cmd="reindex"'),
      ),
  );
  function paint() {
    const p = people[active];
    el(".dmIdentity").innerHTML =
      caption("/status · " + p.name) +
      `<strong>${p.email}</strong><div>${p.org}</div><div class="dmHistory">${caption("Recent conversations")}${visible[active] ? p.logs.map((row) => `<div>${icon("chat")}${row}</div>`).join("") : `<div>No indexed conversations</div>`}</div>`;
    action(
      selected === active
        ? visible[active]
          ? "Verify profile"
          : "Rebuild index"
        : "Switch to " + people[selected].name,
    );
    el('[data-cmd="reindex"]').hidden = selected === active;
  }
  function reindex() {
    const p = people[active];
    const missing = !visible[active];
    visible[active] = true;
    paint();
    status(
      (missing ? "Restored " : "Verified ") +
        p.logs.length +
        " conversations for " +
        p.name +
        " from sample transcripts.",
      "ok",
    );
  }
  paint();
  status(
    [
      "Compare the email and organization before and after a profile change.",
      "Switch workspaces and watch the /status display.",
      "The Work index is empty. Recover its saved conversations.",
    ][site],
  );
  return {
    set(key, value) {
      if (key === "reindex") {
        reindex();
        return;
      }
      selected = value;
      paint();
      status(
        selected === active
          ? "This workspace is active."
          : "Preview command · csw use " + people[selected].name.toLowerCase(),
      );
    },
    run() {
      if (active === selected) {
        if (!visible[active]) {
          reindex();
          return;
        }
        status(
          "/status matches " +
            people[active].name +
            " · " +
            people[active].email,
          "ok",
        );
        return;
      }
      active = selected;
      paint();
      status(
        "csw use " +
          people[active].name.toLowerCase() +
          " · Now using " +
          people[active].org +
          ".",
        "ok",
      );
    },
  };
}

function router({ site, put, el, status, action }) {
  const clients = ["Claude Code", "Codex", "Cursor", "Cline", "Copilot"];
  const stages = ["Available", "Quota reached", "Offline"];
  const providers = ["Aurora", "Lyra", "Orion"];
  let editor = [1, 2, 4][site],
    history = 0;
  const configured = clients.map(() => site !== 1);
  const health = site === 2 ? [1, 2, 0] : [0, 0, 0];
  put(
    panels(
      field("client", "Client", clients, editor) +
        `<div class="dmRoute"></div>` +
        button("Restore direct connection", 'data-cmd="restore" class="dmAlt"'),
      caption("Provider priority") +
        `<div class="dmProviders">${providers.map((item, i) => `<label><span>0${i + 1}</span><b>${item}</b><select aria-label="${item} status" data-select="p${i}">${stages.map((v, j) => `<option value="${j}" ${j === health[i] ? "selected" : ""}>${v}</option>`).join("")}</select></label>`).join("")}</div>`,
    ) + report("Test route"),
  );
  function paint(used = -1) {
    const connected = configured[editor];
    el(".dmRoute").innerHTML =
      `<div>${clients[editor]}</div><div>${connected ? "9router · Local endpoint" : "Direct connection"}</div><div>${used !== -1 ? providers[used] : "Awaiting request"}</div>`;
    el('[data-cmd="restore"]').hidden = !connected;
    for (const [i, item] of [...el(".dmProviders").children].entries()) {
      item.classList.toggle("dmUsed", used === i);
      item.classList.toggle("dmUnavailable", !!health[i]);
    }
    action(connected ? "Test route" : "Connect client");
  }
  paint();
  status(
    [
      "Try the same endpoint with another coding client.",
      "Connect a client, then test the route. You can undo this at any time.",
      "Two providers are unavailable. Test which one receives your request.",
    ][site],
  );
  return {
    set(key, value) {
      if (key === "client") editor = value;
      if (key === "restore") configured[editor] = false;
      if (key.startsWith("p")) health[+key.slice(1)] = value;
      paint();
      status(
        configured[editor]
          ? "Client connected. Test the current provider order."
          : "Direct connection restored for " + clients[editor] + ".",
      );
    },
    run() {
      if (!configured[editor]) {
        configured[editor] = true;
        paint();
        status(
          clients[editor] +
            " connected to the sample 9router endpoint. Test the route now.",
          "ok",
        );
        return;
      }
      const next = health.findIndex((x) => x === 0);
      paint(next);
      if (next === -1) {
        status(
          "All providers unavailable. Mark one available and retry.",
          "warn",
        );
        return;
      }
      history++;
      status(
        "Request " +
          history +
          " · " +
          (next > 0
            ? "Skipped " + providers.slice(0, next).join(" and ") + ". "
            : "") +
          providers[next] +
          " served " +
          clients[editor] +
          " through the same endpoint.",
        "ok",
      );
    },
  };
}

function widget({ site, put, el, status, action, defer, reduced }) {
  const topics = [
    [
      "How do I add the widget?",
      "Add a single asynchronous script to your WordPress page. A visitor can open the launcher while continuing to read.",
      "Installation",
    ],
    [
      "What does it know?",
      "The assistant uses the site’s own content and limits answers to the topics the owner has approved.",
      "Site knowledge",
    ],
    [
      "How do replies stream?",
      "The server passes along small pieces of the answer. The widget displays each piece as soon as it arrives.",
      "Streaming",
    ],
    [
      "Who won the football game?",
      "I can help with widget installation, site knowledge and streaming. Try asking about one of those topics.",
      "Outside this site",
    ],
  ];
  let streaming = site === 2,
    busy = false;
  put(`<div class="dmChat">
    <div class="dmChatTop"><div>${icon("chat")}Widget guide</div>${label("stream", "Stream reply", streaming)}</div>
    <div class="dmTalk" role="log" aria-label="Sample chat"></div>
    <div class="dmPrompts">${["Install", "Knowledge", "Streaming", "Off-topic"].map((word, i) => button(word, `data-cmd="topic" data-arg="${i}"`)).join("")}</div>
    <form class="dmCompose"><input type="text" maxlength="180" data-text="question" aria-label="Ask about the widget" placeholder="Ask about the widget…" autocomplete="off">${main("Send")}</form>
  </div><div class="dmStatus" role="status" aria-live="polite" data-demo-result></div>`);
  const input = el('[data-text="question"]');
  const log = el(".dmTalk");
  function bubble(text, type) {
    const item = document.createElement("p");
    item.className = type;
    item.textContent = text;
    log.append(item);
    log.scrollTop = log.scrollHeight;
    return item;
  }
  function pick(index) {
    input.value = topics[index][0];
    if (!busy)
      status(
        "Ready to send a sample question. Replies come from the local guide.",
      );
  }
  bubble("Hi! Ask me how the WordPress chat widget works.", "dmBot");
  pick(site);
  status("Scripted replies from a local guide. No messages leave this screen.");
  function run() {
    if (busy) return;
    const q = input.value.trim();
    if (!q) {
      input.focus();
      status("Type a question or pick one of the suggested topics.");
      return;
    }
    const selected = topics.findIndex((item) => item[0] === q);
    const id =
      selected >= 0
        ? selected
        : /install|wordpress|script|embed|add|tích hợp|cài/i.test(q)
          ? 0
          : /content|knowledge|topic|scope|know|nguồn|nội dung/i.test(q)
            ? 1
            : /stream|latency|speed|reply|replies|trả lời/i.test(q)
              ? 2
              : 3;
    const [, reply, source] = topics[id];
    input.value = "";
    if (log.childElementCount > 8) {
      log.firstElementChild.remove();
      log.firstElementChild.remove();
    }
    bubble(q, "dmVisitor");
    const output = bubble("", "dmBot");
    const words = reply.split(" ");
    let cursor = 0;
    busy = true;
    const stream = streaming && !reduced;
    const send = el("[data-demo-action]");
    send.disabled = true;
    action("Sending");
    output.setAttribute("aria-busy", "true");
    status("Reading the local guide…");
    function next() {
      cursor = stream ? Math.min(words.length, cursor + 2) : words.length;
      output.textContent = words.slice(0, cursor).join(" ");
      log.scrollTop = log.scrollHeight;
      if (cursor < words.length) {
        defer(next, 68);
        return;
      }
      busy = false;
      send.disabled = false;
      action("Send");
      output.removeAttribute("aria-busy");
      status(
        id === 3
          ? "Topic limit applied · No source in this guide."
          : "Local guide · " +
              source +
              " · " +
              (stream
                ? "Streamed in " + Math.ceil(words.length / 2) + " pieces"
                : "Reply complete"),
        id === 3 ? "warn" : "ok",
      );
    }
    defer(next, reduced ? 0 : 130);
  }
  return {
    set(key, value) {
      if (key === "topic") pick(value);
      if (key === "stream") streaming = value;
    },
    run,
  };
}

const pages = [
  [
    {
      id: 1,
      user: "An",
      body: "Love the colours.",
      replies: [
        { id: 2, by: { name: "Hoa" }, text: "The violet sky is beautiful." },
      ],
    },
    { id: 3, user: "Alex", body: "Does this run on mobile?" },
  ],
  [
    { id: 4, by: { name: "Kai" }, text: "Please share the night view." },
    { id: 5, user: "Linh", body: "I like the koi." },
  ],
  [
    { id: 5, user: "Linh", body: "I like the koi." },
    {
      id: 6,
      by: { name: "Sam" },
      text: "The rain looks great.",
      replies: [{ id: 7, user: "Jo", body: "I can see the reflections!" }],
    },
  ],
];

function normalize(pages, includeReplies) {
  const items = new Map();
  function visit(comment, parent = null) {
    const { id, user, by, text, body, replies } = comment;
    items.set(id, {
      id,
      author: user ?? by.name,
      comment: body ?? text,
      parent,
    });
    if (includeReplies) replies?.forEach((reply) => visit(reply, id));
  }
  for (const page of pages) page.forEach((comment) => visit(comment));
  return Array.from(items.values());
}
function comments({ site, put, el, status, action, defer, clear, reduced }) {
  let count = site === 2 ? pages.length : 0,
    attempted = false,
    running = false,
    filter = "",
    format = 0,
    answers = true,
    delay = site === 1,
    exported = false;
  put(`<div class="dmData">
    <div class="dmJob">${caption("Sample post · Night flight")}<div class="dmSteps"></div></div>
    <div class="dmSettings">${label("replies", "Include replies", true)}${label("retry", "Interrupt page 2", delay)}</div>
    <div class="dmTableBar"><input type="search" placeholder="Filter by author or text" data-text="filter" aria-label="Filter comments" maxlength="80" autocomplete="off">${choice("format", "Preview", ["Rows", "CSV", "JSON"], 0)}</div>
    <div class="dmTable" tabindex="0" role="region" aria-label="Sample results"></div>
    </div>${report("Start job", button("Start over", 'class="dmAlt" data-cmd="again"'))}`);
  function show() {
    const rows = normalize(pages.slice(0, count), answers).filter((row) =>
      (row.author + " " + row.comment).toLowerCase().includes(filter),
    );
    el(".dmSteps").innerHTML = [0, 1, 2]
      .map(
        (i) =>
          `<span class="${count > i ? "done" : running && count === i ? "current" : ""}">${count > i ? icon("check") : ""}Page ${i + 1}</span>`,
      )
      .join("");
    const table = el(".dmTable");
    if (!rows.length) {
      table.innerHTML = `<div class="dmEmpty">${icon("stack")}${count ? "No matches found." : running ? "Reading sample…" : "3 local pages ready"}</div>`;
    } else if (format === 0) {
      table.innerHTML = `<table><thead><tr><th>ID</th><th>Author</th><th>Comment</th></tr></thead><tbody>${rows.map((row) => `<tr><td>${row.id}</td><td>${row.author}</td><td>${row.parent ? "↳ " : ""}${row.comment}</td></tr>`).join("")}</tbody></table>`;
    } else {
      const lines = rows.map((row) =>
        Object.values(row)
          .map((v) => '"' + String(v ?? "").replaceAll('"', '""') + '"')
          .join(","),
      );
      const preview = document.createElement("pre");
      preview.textContent =
        format === 1
          ? ["id,author,comment,parent", ...lines].join("\n")
          : JSON.stringify(rows, null, 2);
      table.replaceChildren(preview);
    }
    el('[data-cmd="again"]').hidden = running || !count;
    action(
      running
        ? "Pause"
        : count === 3
          ? exported
            ? "View rows"
            : "Preview CSV"
          : count
            ? "Resume"
            : "Start job",
    );
    return rows.length + " matching " + (rows.length === 1 ? "row" : "rows");
  }
  function step() {
    if (!running) return;
    if (count === 1 && delay && !attempted) {
      attempted = true;
      status("Sample page 2 interrupted. Waiting to retry…", "warn");
      defer(step, reduced ? 90 : 610);
      return;
    }
    count++;
    running = count < 3;
    const n = show();
    if (running) {
      status("Page " + count + " of 3 · " + n);
      defer(step, reduced ? 60 : 330);
    } else
      status(
        "Complete · " +
          n +
          " · 1 duplicate removed" +
          (attempted ? " · 1 retry" : ""),
        "ok",
      );
  }
  function setFormat(i) {
    format = i;
    exported = i === 1;
    for (const b of el('[data-group="format"]').children)
      b.setAttribute("aria-pressed", String(+b.dataset.choice === i));
  }
  show();
  status(
    site === 2
      ? "Seven sample comments are ready. Preview the normalized CSV."
      : "Explore nested replies using example data stored in this demo.",
  );
  return {
    set(key, value) {
      if (key === "again") {
        clear();
        count = 0;
        attempted = false;
        setFormat(0);
      }
      if (key === "format") setFormat(value);
      if (key === "replies") answers = value;
      if (key === "retry") delay = value;
      if (key === "filter") filter = value.toLowerCase().trim();
      const n = show();
      if (!running)
        status(
          count
            ? n + " · " + ["Table", "CSV preview", "JSON preview"][format]
            : "Sample ready to process.",
        );
    },
    run() {
      if (running) {
        clear();
        running = false;
        show();
        status("Paused after " + count + " pages.");
        return;
      }
      if (count === 3) {
        setFormat(exported ? 0 : 1);
        const n = show();
        status((exported ? "CSV preview" : "Table") + " · " + n + ".", "ok");
        return;
      }
      running = true;
      show();
      status("Reading the local sample…");
      defer(step, reduced ? 60 : 270);
    },
  };
}
