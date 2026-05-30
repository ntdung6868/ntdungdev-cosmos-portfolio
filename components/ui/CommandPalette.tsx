"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { siteConfig } from "@/lib/seo";

/* signature easing from the design system contract */
const EASE = [0.22, 1, 0.36, 1] as const;

type CommandRun = (ctx: { close: () => void; markCopied: () => void }) => void;

type Command = {
  id: string;
  title: string;
  /** trailing hint shown right-aligned (shortcut, domain, etc.) */
  hint?: string;
  /** leading mono glyph (unicode, not an icon lib) */
  glyph: string;
  /** extra terms to match against beyond the title */
  keywords?: string[];
  run: CommandRun;
};

type Section = {
  id: string;
  label: string;
  commands: Command[];
};

/* ---- helpers ------------------------------------------------------------ */

function smoothScrollTo(hash: string) {
  if (typeof document === "undefined") return;
  const id = hash.replace(/^#/, "");
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    // keep the hash in sync without yanking the scroll position
    if (typeof history !== "undefined" && history.replaceState) {
      history.replaceState(null, "", hash);
    } else {
      window.location.hash = hash;
    }
  } else {
    window.location.hash = hash;
  }
}

function openExternal(url?: string) {
  if (!url) return;
  const win = window.open(url, "_blank", "noopener,noreferrer");
  if (win) win.opener = null;
}

/** lightweight subsequence-or-substring fuzzy score; lower is better, null = no match */
function fuzzyScore(query: string, target: string): number | null {
  const q = query.toLowerCase().trim();
  const t = target.toLowerCase();
  if (!q) return 0;

  const direct = t.indexOf(q);
  if (direct !== -1) return direct; // contiguous match — best, weighted by position

  // subsequence fallback
  let ti = 0;
  let gaps = 0;
  let lastHit = -1;
  for (let qi = 0; qi < q.length; qi += 1) {
    const ch = q[qi];
    let found = -1;
    while (ti < t.length) {
      if (t[ti] === ch) {
        found = ti;
        ti += 1;
        break;
      }
      ti += 1;
    }
    if (found === -1) return null;
    if (lastHit !== -1) gaps += found - lastHit - 1;
    lastHit = found;
  }
  return 1000 + gaps; // subsequence matches rank below contiguous ones
}

/* ---- component ----------------------------------------------------------- */

export function CommandPalette() {
  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // remember what had focus so we can restore it on close
  const restoreFocus = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
    setCopied(false);
  }, []);

  const markCopied = useCallback(() => {
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1600);
  }, []);

  /* ---- command catalogue (memoized; uses siteConfig values) ----------- */
  const sections = useMemo<Section[]>(() => {
    const email = siteConfig?.email;
    const github = siteConfig?.github;
    const npm = siteConfig?.npm;

    const navigate: Command[] = [
      { id: "nav-work", title: "Work", hint: "#work", glyph: "◆", keywords: ["projects", "case studies", "portfolio"], run: () => smoothScrollTo("#work") },
      { id: "nav-about", title: "About", hint: "#about", glyph: "◇", keywords: ["bio", "who", "profile"], run: () => smoothScrollTo("#about") },
      { id: "nav-stack", title: "Stack", hint: "#stack", glyph: "▤", keywords: ["tech", "tools", "capabilities", "skills"], run: () => smoothScrollTo("#stack") },
      { id: "nav-logs", title: "Logs", hint: "#logs", glyph: "▦", keywords: ["activity", "writing", "notes", "changelog"], run: () => smoothScrollTo("#logs") },
      { id: "nav-contact", title: "Contact", hint: "#contact", glyph: "◈", keywords: ["reach", "hire", "talk"], run: () => smoothScrollTo("#contact") },
    ];

    const links: Command[] = [];
    if (github) {
      links.push({
        id: "link-github",
        title: "Open GitHub",
        hint: "github ↗",
        glyph: "⌥",
        keywords: ["code", "repos", "source", "git"],
        run: () => openExternal(github),
      });
    }
    if (npm) {
      links.push({
        id: "link-npm",
        title: "Open npm",
        hint: "npm ↗",
        glyph: "⌘",
        keywords: ["packages", "registry", "publish"],
        run: () => openExternal(npm),
      });
    }

    const resume: Command[] = [
      {
        id: "cv-view",
        title: "View CV",
        hint: "/cv",
        glyph: "▣",
        keywords: ["resume", "curriculum", "vitae", "experience"],
        run: () => {
          window.location.href = "/cv";
        },
      },
      {
        id: "cv-pdf",
        title: "Download CV PDF",
        hint: "pdf ↓",
        glyph: "⤓",
        keywords: ["resume", "curriculum", "vitae", "download", "file"],
        run: () => openExternal("/assets/cv.pdf"),
      },
    ];

    const contact: Command[] = [];
    if (email) {
      contact.push({
        id: "contact-email",
        title: "Email me",
        hint: email,
        glyph: "✉",
        keywords: ["mail", "message", "write", "reach"],
        run: () => {
          window.location.href = `mailto:${email}`;
        },
      });
      contact.push({
        id: "contact-copy",
        title: "Copy email",
        hint: "⌘C",
        glyph: "⧉",
        keywords: ["clipboard", "address", "mail"],
        run: ({ markCopied: mc }) => {
          const nav = typeof navigator !== "undefined" ? navigator : undefined;
          if (nav?.clipboard?.writeText) {
            nav.clipboard
              .writeText(email)
              .then(() => mc())
              .catch(() => {
                /* clipboard denied — fail silently */
              });
          }
        },
      });
    }

    const all: Section[] = [
      { id: "navigate", label: "navigate", commands: navigate },
      { id: "links", label: "links", commands: links },
      { id: "resume", label: "resume", commands: resume },
      { id: "contact", label: "contact", commands: contact },
    ];

    return all.filter((s) => s.commands.length > 0);
  }, []);

  /* ---- filtered, flattened view --------------------------------------- */
  const filteredSections = useMemo<Section[]>(() => {
    if (!query.trim()) return sections;
    const out: Section[] = [];
    for (const section of sections) {
      const scored = section.commands
        .map((cmd) => {
          const haystack = [cmd.title, cmd.hint ?? "", ...(cmd.keywords ?? [])].join(" ");
          const titleScore = fuzzyScore(query, cmd.title);
          const anyScore = fuzzyScore(query, haystack);
          const score =
            titleScore !== null && anyScore !== null
              ? Math.min(titleScore, anyScore)
              : titleScore ?? anyScore;
          return { cmd, score };
        })
        .filter((r) => r.score !== null)
        .sort((a, b) => (a.score as number) - (b.score as number))
        .map((r) => r.cmd);
      if (scored.length) out.push({ ...section, commands: scored });
    }
    return out;
  }, [sections, query]);

  // flat list of commands in render order, for keyboard nav + active index
  const flat = useMemo(
    () => filteredSections.flatMap((s) => s.commands),
    [filteredSections]
  );

  // keep active index in range whenever results change
  useEffect(() => {
    setActive((a) => {
      if (flat.length === 0) return 0;
      return Math.min(a, flat.length - 1);
    });
  }, [flat.length]);

  /* ---- global open hooks: ⌘K / Ctrl+K + custom event ------------------ */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) restoreFocus.current = document.activeElement as HTMLElement | null;
          return next;
        });
      }
    };
    const onOpenEvent = () => {
      restoreFocus.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-palette", onOpenEvent as EventListener);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-command-palette", onOpenEvent as EventListener);
    };
  }, []);

  /* ---- per-open setup: focus input, lock scroll ----------------------- */
  useEffect(() => {
    if (!open) {
      // restore focus to the element that triggered the palette
      const el = restoreFocus.current;
      if (el && typeof el.focus === "function") {
        // defer so it lands after the exit animation unmounts the panel
        const t = setTimeout(() => el.focus(), 0);
        return () => clearTimeout(t);
      }
      return;
    }

    setActive(0);
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 20);

    const { body } = document;
    const prevOverflow = body.style.overflow;
    body.style.overflow = "hidden";

    return () => {
      clearTimeout(focusTimer);
      body.style.overflow = prevOverflow;
    };
  }, [open]);

  // cleanup the copied timer on unmount
  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    []
  );

  /* ---- keyboard nav within the palette -------------------------------- */
  const runCommand = useCallback(
    (cmd: Command | undefined) => {
      if (!cmd) return;
      cmd.run({ close, markCopied });
      // close after running, except for the copy command which shows feedback
      if (cmd.id !== "contact-copy") close();
    },
    [close, markCopied]
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (flat.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((a) => (a + 1) % flat.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => (a - 1 + flat.length) % flat.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        runCommand(flat[active]);
      }
    },
    [active, close, flat, runCommand]
  );

  /* ---- auto-scroll the active row into view ---------------------------- */
  useEffect(() => {
    if (!open) return;
    const node = rowRefs.current[active];
    node?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  /* ---- map flat index -> row for hover/active styling ------------------ */
  rowRefs.current = [];
  let runningIndex = -1;

  /* ---- motion variants ------------------------------------------------- */
  const backdropMotion = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: reduceMotion ? 0 : 0.22, ease: EASE },
  };

  const panelMotion = {
    initial: reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 },
    animate: reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 },
    exit: reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 8 },
    transition: { duration: reduceMotion ? 0 : 0.28, ease: EASE },
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="command-palette"
          className="fixed inset-0 z-[120] flex items-start justify-center px-4 pt-[14vh] sm:pt-[16vh]"
          aria-hidden={false}
        >
          {/* backdrop */}
          <motion.button
            type="button"
            aria-label="Close command palette"
            tabIndex={-1}
            onClick={close}
            className="absolute inset-0 cursor-default bg-bg/70 backdrop-blur-md"
            {...backdropMotion}
          />

          {/* panel */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onKeyDown={onKeyDown}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border)] bg-surface/90 shadow-glow-strong backdrop-blur-xl"
            {...panelMotion}
          >
            {/* faint top hairline glow */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan to-transparent opacity-70"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-10 -top-px h-10 bg-cyan/[0.06] blur-2xl"
            />

            {/* prompt line */}
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
              <span
                aria-hidden
                className="select-none font-mono text-base leading-none text-cyan shadow-glow"
              >
                ›
              </span>
              <input
                ref={inputRef}
                id="command-palette-input"
                name="command"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                type="text"
                role="combobox"
                aria-expanded
                aria-controls="command-palette-list"
                aria-autocomplete="list"
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                placeholder="type a command…"
                className="min-w-0 flex-1 bg-transparent font-mono text-sm text-ink caret-cyan outline-none placeholder:text-muted/70"
              />
              <span
                aria-hidden
                className="select-none rounded-md border border-[var(--border)] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted"
              >
                esc
              </span>
            </div>

            {/* list */}
            <div
              ref={listRef}
              id="command-palette-list"
              role="listbox"
              aria-label="Commands"
              className="no-scrollbar max-h-[52vh] overflow-y-auto overscroll-contain py-2"
            >
              {flat.length === 0 ? (
                <div className="px-5 py-8 text-center font-mono text-xs tracking-wide text-muted">
                  <span className="text-cyan">⌀</span> no commands matched{" "}
                  <span className="text-ink">&ldquo;{query}&rdquo;</span>
                </div>
              ) : (
                filteredSections.map((section) => (
                  <div key={section.id} className="px-2 pb-1.5">
                    <div className="px-3 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.28em] text-muted/80">
                      {section.label}
                    </div>
                    <div className="flex flex-col">
                      {section.commands.map((cmd) => {
                        runningIndex += 1;
                        const index = runningIndex;
                        const isActive = index === active;
                        const isCopyDone = cmd.id === "contact-copy" && copied;
                        return (
                          <button
                            key={cmd.id}
                            ref={(el) => {
                              rowRefs.current[index] = el;
                            }}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            data-cursor="pointer"
                            onMouseEnter={() => setActive(index)}
                            onMouseMove={() => {
                              if (active !== index) setActive(index);
                            }}
                            onClick={() => runCommand(cmd)}
                            style={
                              {
                                borderLeftColor: isActive
                                  ? "var(--cyan)"
                                  : "transparent",
                              } as CSSProperties
                            }
                            className={[
                              "group flex w-full items-center gap-3 rounded-md border-l-2 px-3 py-2.5 text-left transition-colors duration-150",
                              "focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan/60",
                              isActive
                                ? "bg-cyan/[0.06]"
                                : "hover:bg-white/[0.02]",
                            ].join(" ")}
                          >
                            <span
                              aria-hidden
                              className={[
                                "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-[13px] leading-none transition-colors duration-150",
                                isActive
                                  ? "border-cyan/40 bg-cyan/10 text-cyan"
                                  : "border-[var(--border)] text-muted group-hover:text-ink",
                              ].join(" ")}
                            >
                              {cmd.glyph}
                            </span>

                            <span
                              className={[
                                "flex-1 truncate font-display text-sm tracking-tight transition-colors duration-150",
                                isActive ? "text-ink" : "text-ink/85",
                              ].join(" ")}
                            >
                              {cmd.title}
                            </span>

                            {isCopyDone ? (
                              <span className="shrink-0 font-mono text-[11px] tracking-wide text-term-green">
                                copied ✓
                              </span>
                            ) : cmd.hint ? (
                              <span
                                className={[
                                  "shrink-0 truncate font-mono text-[11px] tracking-wide transition-colors duration-150",
                                  "max-w-[42%] text-right",
                                  isActive
                                    ? "text-cyan/80"
                                    : "text-muted/70 group-hover:text-muted",
                                ].join(" ")}
                              >
                                {cmd.hint}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* footer hint bar */}
            <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] px-4 py-2.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted/70">
                {siteConfig?.name ?? "command deck"}
              </span>
              <span className="flex items-center gap-3 font-mono text-[10px] tracking-wide text-muted/70">
                <span className="hidden items-center gap-1.5 sm:flex">
                  <kbd className="rounded border border-[var(--border)] px-1.5 py-0.5 text-cyan/80">
                    ↑↓
                  </kbd>
                  navigate
                </span>
                <span className="flex items-center gap-1.5">
                  <kbd className="rounded border border-[var(--border)] px-1.5 py-0.5 text-cyan/80">
                    ↵
                  </kbd>
                  run
                </span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
