#!/usr/bin/env node
/**
 * Generates public/assets/cv.pdf — a clean, professional one/two-page CV that
 * mirrors the content of app/cv/CVDocument.tsx. Zero dependencies: emits a
 * valid PDF 1.4 using the built-in Helvetica standard fonts (no embedding),
 * with accurate word-wrapping via embedded Helvetica AFM width tables.
 *
 * Run:  node scripts/generate-cv-pdf.mjs
 * Keep the content here in sync with CVDocument.tsx / lib/seo.ts / lib/projects.ts.
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "../public/assets/cv.pdf");

/* ----------------------------------------------------------------------------
 * Content (kept in sync with the on-site CV)
 * ------------------------------------------------------------------------- */
const NAME = "Tri Dung Nguyen";
const ROLE = "Full-Stack · AI & Automation Engineer";
const TAGLINE = "I build the tooling that routes AI.";
const CONTACT = [
  "ntdungdev73@gmail.com",
  "github.com/ntdung6868",
  "npmjs.com/~ntdung6868",
];

const PROFILE =
  "I'm a full-stack engineer who builds across the whole AI & web stack — from " +
  "AI gateways and chatbots to CRMs, automations, and custom WordPress sites. " +
  "I ship front-to-infra: Next.js/React front ends, Node/Go services, and the " +
  "developer tooling that routes AI under the hood.";

const EXPERIENCE = [
  {
    role: "Full-Stack / AI & Automation Engineer",
    org: "Freelance & Product Work",
    period: "2021 — present",
    points: [
      "Publish my own CLIs on npm (cxsw, csw) for switching AI coding backends & accounts.",
      "Contribute to AI-gateway tooling (CLIProxyAPI, 9router) that routes multiple model CLIs.",
      "Ship full-stack web apps: Next.js/React front ends, Node/Go services, SQLite/Postgres data.",
      "Design and run n8n workflows that automate content, scraping, and ops.",
    ],
  },
  {
    role: "WordPress & Web Developer",
    org: "Client Projects",
    period: "2019 — 2021",
    points: [
      "Built AI chatbot landing pages and embeddable chat widgets for WordPress products.",
      "Delivered custom WordPress themes, plugins, CRMs, payment flows, and marketing automation.",
    ],
  },
];

const WORK = [
  ["codex-cli-switcher (cxsw)", "2025", "My macOS CLI that routes the OpenAI Codex CLI between native ChatGPT, CLIProxyAPI, and 9Router backends."],
  ["claude-account-switcher (csw)", "2025", "My CLI to switch between multiple Claude Code accounts on one machine — OAuth snapshots, secure by construction."],
  ["CLIProxyAPI  (contributor)", "2025", "Local gateway that unifies Gemini, Codex, Claude, and Qwen behind one OpenAI-compatible API."],
  ["9router  (contributor)", "2025", "Connect Claude Code, Codex, Cursor, Cline & Copilot through one local router."],
  ["AI Chatbot — Landing & Widget", "2025", "Marketing landing page and embeddable AI chat widget for a WordPress chatbot product."],
  ["Social Comments Scraper", "2025", "Full-stack React app that harvests and structures social comments at scale — live at crawlcomments.duckdns.org."],
];

const SKILLS = [
  "TypeScript", "Go", "Python", "Next.js", "React", "Node.js",
  "n8n", "WordPress", "Docker", "Prisma", "SQLite", "OAuth",
];

/* ----------------------------------------------------------------------------
 * Helvetica AFM widths (1000-unit em) for accurate word wrap.
 * Indexed by char code 32..126 (printable ASCII). Source: Adobe Core 14 AFM.
 * ------------------------------------------------------------------------- */
// prettier-ignore
const HELV = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
// prettier-ignore
const HELVB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];

function widthOf(text, size, bold) {
  const table = bold ? HELVB : HELV;
  let w = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    w += (c >= 32 && c <= 126 ? table[c - 32] : 556) / 1000;
  }
  return w * size;
}

function wrap(text, size, bold, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (widthOf(candidate, size, bold) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/* ----------------------------------------------------------------------------
 * Page model — A4, simple top-down text flow with page breaks.
 * ------------------------------------------------------------------------- */
const PAGE_W = 595.28; // A4 points
const PAGE_H = 841.89;
const MARGIN = 56;
const CONTENT_W = PAGE_W - MARGIN * 2;

const INK = "0.106 0.129 0.169"; // ~#1b2233 dark slate (print-friendly)
const MUTED = "0.42 0.45 0.5";
const CYAN = "0.075 0.55 0.62"; // darker cyan that reads on white paper
const RULE = "0.85 0.87 0.9";

// PDF text escaping
const esc = (s) => s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)").replace(/[–—]/g, "-");

const pages = [];
let ops = [];
let y = PAGE_H - MARGIN;

function newPage() {
  if (ops.length) pages.push(ops.join("\n"));
  ops = [];
  y = PAGE_H - MARGIN;
}
function ensure(space) {
  if (y - space < MARGIN) newPage();
}
function text(str, { size = 10, bold = false, color = INK, x = MARGIN, gap = 4 } = {}) {
  ensure(size + gap);
  const font = bold ? "/F2" : "/F1";
  ops.push(`BT ${font} ${size} Tf ${color} rg 1 0 0 1 ${x.toFixed(2)} ${(y - size).toFixed(2)} Tm (${esc(str)}) Tj ET`);
  y -= size + gap;
}
function paragraph(str, { size = 10, bold = false, color = INK, x = MARGIN, width = CONTENT_W, leading = 4 } = {}) {
  for (const line of wrap(str, size, bold, width)) {
    text(line, { size, bold, color, x, gap: leading });
  }
}
function rule() {
  ensure(10);
  ops.push(`${RULE} RG 0.7 w ${MARGIN} ${y.toFixed(2)} m ${(PAGE_W - MARGIN).toFixed(2)} ${y.toFixed(2)} l S`);
  y -= 12;
}
function gap(n) { y -= n; }
function sectionHeading(label) {
  ensure(24);
  gap(8);
  // letter-spaced uppercase tracking, mono-ish via Helvetica-Bold small
  text(label.toUpperCase().split("").join(" "), { size: 8, bold: true, color: MUTED, gap: 8 });
}
function rowHeading(left, right) {
  ensure(16);
  const font = "/F2";
  const ry = (y - 11).toFixed(2);
  ops.push(`BT ${font} 11.5 Tf ${INK} rg 1 0 0 1 ${MARGIN} ${ry} Tm (${esc(left)}) Tj ET`);
  const rw = widthOf(right, 9, false);
  ops.push(`BT /F1 9 Tf ${MUTED} rg 1 0 0 1 ${(PAGE_W - MARGIN - rw).toFixed(2)} ${ry} Tm (${esc(right)}) Tj ET`);
  y -= 11.5 + 3;
}

/* ----------------------------------------------------------------------------
 * Compose
 * ------------------------------------------------------------------------- */
// Header
text(NAME, { size: 26, bold: true, gap: 6 });
text(ROLE, { size: 11, color: CYAN, gap: 4 });
paragraph(TAGLINE, { size: 9.5, color: MUTED, leading: 4 });
gap(4);
text(CONTACT.join("     "), { size: 9, color: MUTED, gap: 6 });
rule();

// Profile
sectionHeading("Profile");
paragraph(PROFILE, { size: 10, leading: 4.5 });

// Experience
sectionHeading("Experience");
for (const job of EXPERIENCE) {
  rowHeading(job.role, job.period);
  text(job.org, { size: 9, color: CYAN, gap: 5 });
  for (const p of job.points) {
    // bullet + hanging indent
    ensure(13);
    ops.push(`BT /F1 9.5 Tf ${CYAN} rg 1 0 0 1 ${MARGIN} ${(y - 9.5).toFixed(2)} Tm (·) Tj ET`);
    const lines = wrap(p, 9.5, false, CONTENT_W - 14);
    let first = true;
    for (const line of lines) {
      ensure(12);
      ops.push(`BT /F1 9.5 Tf ${INK} rg 1 0 0 1 ${(MARGIN + 14).toFixed(2)} ${(y - 9.5).toFixed(2)} Tm (${esc(line)}) Tj ET`);
      y -= 9.5 + 3;
      first = false;
    }
  }
  gap(6);
}

// Selected work
sectionHeading("Selected work");
for (const [title, year, desc] of WORK) {
  rowHeading(title, year);
  paragraph(desc, { size: 9.5, color: MUTED, leading: 3.5 });
  gap(5);
}

// Skills
sectionHeading("Skills");
paragraph(SKILLS.join("  ·  "), { size: 10, color: INK, leading: 4 });

// Footer
gap(10);
rule();
text(`(c) ${new Date().getFullYear()} ${NAME} — built with the same deck you just explored.`, { size: 8.5, color: MUTED });

newPage(); // flush last page

/* ----------------------------------------------------------------------------
 * Assemble PDF objects
 * ------------------------------------------------------------------------- */
const objects = [];
const addObj = (body) => { objects.push(body); return objects.length; };

const fontHelv = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
const fontHelvB = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");

const pageObjNums = [];
const contentObjNums = [];
for (const content of pages) {
  const stream = `<< /Length ${Buffer.byteLength(content, "latin1")} >>\nstream\n${content}\nendstream`;
  contentObjNums.push(addObj(stream));
}

// Pages parent placeholder index (filled after we know kids)
const pagesParentNum = objects.length + pages.length + 1; // will set explicitly below

for (let i = 0; i < pages.length; i++) {
  const num = addObj(
    `<< /Type /Page /Parent ${pagesParentNum} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
    `/Resources << /Font << /F1 ${fontHelv} 0 R /F2 ${fontHelvB} 0 R >> >> ` +
    `/Contents ${contentObjNums[i]} 0 R >>`
  );
  pageObjNums.push(num);
}

const kids = pageObjNums.map((n) => `${n} 0 R`).join(" ");
const pagesNum = addObj(`<< /Type /Pages /Count ${pageObjNums.length} /Kids [${kids}] >>`);
// sanity: our predicted parent number must match
if (pagesNum !== pagesParentNum) {
  // re-point pages to the actual pages object by rewriting their /Parent refs
  for (const pn of pageObjNums) {
    objects[pn - 1] = objects[pn - 1].replace(/\/Parent \d+ 0 R/, `/Parent ${pagesNum} 0 R`);
  }
}
const catalogNum = addObj(`<< /Type /Catalog /Pages ${pagesNum} 0 R >>`);

// Serialize with xref
let pdf = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
const offsets = [];
for (let i = 0; i < objects.length; i++) {
  offsets.push(Buffer.byteLength(pdf, "latin1"));
  pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
}
const xrefStart = Buffer.byteLength(pdf, "latin1");
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
for (const off of offsets) {
  pdf += `${String(off).padStart(10, "0")} 00000 n \n`;
}
pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogNum} 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, Buffer.from(pdf, "latin1"));
console.log(`Wrote ${OUT} — ${pages.length} page(s), ${Buffer.byteLength(pdf, "latin1")} bytes`);
