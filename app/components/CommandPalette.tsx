"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PROJECTS } from "../lib/projects";
import { setTheme, useIsDark } from "../lib/useIsDark";

/* ─────────────────────────────────────────────────────────────
   CommandPalette: a tiny terminal opened with Ctrl+K / ⌘K
   (or by dispatching `window.dispatchEvent(new Event("open-palette"))`).
   ───────────────────────────────────────────────────────────── */

export const OPEN_PALETTE_EVENT = "open-palette";

const EMAIL = "nitheshbnaik@gmail.com";
const GITHUB = "https://github.com/NitheshNaik";
const LINKEDIN = "https://www.linkedin.com/in/nitheshnaik/";

type Line = { kind: "in" | "out" | "err"; text: string };
type Suggestion = { cmd: string; hint: string };

const BASE_SUGGESTIONS: Suggestion[] = [
  { cmd: "help", hint: "list all commands" },
  { cmd: "projects", hint: "go to projects" },
  { cmd: "resume", hint: "view resume" },
  { cmd: "cinema", hint: "films I've watched" },
  { cmd: "music", hint: "what I listen to" },
  { cmd: "home", hint: "back to ~" },
  { cmd: "theme", hint: "toggle light / dark" },
  { cmd: "email", hint: "write to me" },
  { cmd: "github", hint: "open GitHub" },
  { cmd: "linkedin", hint: "open LinkedIn" },
  { cmd: "whoami", hint: "short bio" },
  { cmd: "ls projects", hint: "list project ids" },
  { cmd: "clear", hint: "clear the screen" },
  { cmd: "exit", hint: "close (esc)" },
  ...PROJECTS.map((p) => ({ cmd: `open ${p.slug}`, hint: p.title })),
];

const HELP = [
  "navigation   home · projects · resume · cinema · music",
  "projects     ls projects · open <id>",
  "contact      email · github · linkedin",
  "misc         whoami · theme [dark|light] · clear · exit",
];

export default function CommandPalette() {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const isDark = useIsDark();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [sel, setSel] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const outRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setInput("");
    setTimeout(() => returnFocus.current?.focus?.({ preventScroll: true }), 0);
  }, []);

  const show = useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);

  // global shortcut + custom event
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) close();
        else show();
      }
    };
    const onEvent = () => show();
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, onEvent);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, onEvent);
    };
  }, [open, close, show]);

  // focus input + lock scroll while open
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // keep output scrolled to bottom
  useEffect(() => {
    outRef.current?.scrollTo({ top: outRef.current.scrollHeight });
  }, [lines]);

  const suggestions = useMemo(() => {
    const q = input.trim().toLowerCase();
    if (!q) return BASE_SUGGESTIONS.slice(0, 8);
    return BASE_SUGGESTIONS.filter(
      (s) => s.cmd.includes(q) || s.hint.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [input]);

  useEffect(() => setSel(0), [input]);

  const print = (out: Line[]) => setLines((l) => [...l, ...out]);

  const go = (href: string, label: string) => {
    print([{ kind: "out", text: `→ opening ${label}…` }]);
    setTimeout(() => {
      close();
      router.push(href);
    }, 220);
  };

  const openProject = (slug: string) => {
    const p = PROJECTS.find((x) => x.slug === slug);
    if (!p) {
      print([
        { kind: "err", text: `no project "${slug}". try: ls projects` },
      ]);
      return;
    }
    print([{ kind: "out", text: `→ opening ${p.title}…` }]);
    setTimeout(() => {
      close();
      if (pathname === "/project") window.location.hash = p.slug;
      else router.push(`/project#${p.slug}`);
    }, 220);
  };

  const run = (raw: string) => {
    const cmdline = raw.trim();
    if (!cmdline) return;
    setHistory((h) => [cmdline, ...h].slice(0, 30));
    setHistIdx(-1);
    setInput("");
    print([{ kind: "in", text: cmdline }]);

    const [cmd, ...args] = cmdline.toLowerCase().split(/\s+/);
    const arg = args.join(" ");

    switch (cmd) {
      case "help":
      case "?":
        print(HELP.map((text) => ({ kind: "out" as const, text })));
        return;
      case "home":
      case "~":
        return go("/", "home");
      case "cd": {
        const target = arg.replace(/^\.?\//, "").replace(/\/$/, "");
        if (!target || target === "~" || target === "..") return go("/", "home");
        if (["projects", "project"].includes(target)) return go("/project", "projects");
        if (["resume", "cinema", "music"].includes(target)) return go(`/${target}`, target);
        print([{ kind: "err", text: `cd: no such directory: ${arg}` }]);
        return;
      }
      case "projects":
      case "project":
        return go("/project", "projects");
      case "resume":
      case "cv":
        return go("/resume", "resume");
      case "cinema":
      case "movies":
      case "films":
        return go("/cinema", "cinema");
      case "music":
        return go("/music", "music");
      case "ls":
        if (arg.includes("project")) {
          print(
            PROJECTS.map((p) => ({
              kind: "out" as const,
              text: `${p.live ? "●" : "○"} ${p.slug.padEnd(20)} ${p.title}`,
            })),
          );
          print([{ kind: "out", text: "● = live demo   ·   open <id> for details" }]);
        } else {
          print([{ kind: "out", text: "projects/  resume.pdf  cinema/  music/" }]);
        }
        return;
      case "open":
      case "cat":
        if (!arg) {
          print([{ kind: "err", text: "usage: open <project-id>  (see: ls projects)" }]);
          return;
        }
        return openProject(arg.replace(/^\.?\/?projects\//, ""));
      case "theme": {
        const next =
          arg === "dark" ? true : arg === "light" ? false : !isDark;
        setTheme(next);
        print([{ kind: "out", text: `theme set to ${next ? "dark" : "light"}` }]);
        return;
      }
      case "email":
      case "mail":
      case "contact":
        print([{ kind: "out", text: `→ ${EMAIL}` }]);
        window.location.href = `mailto:${EMAIL}`;
        return;
      case "github":
        print([{ kind: "out", text: `→ ${GITHUB}` }]);
        window.open(GITHUB, "_blank", "noopener,noreferrer");
        return;
      case "linkedin":
        print([{ kind: "out", text: `→ ${LINKEDIN}` }]);
        window.open(LINKEDIN, "_blank", "noopener,noreferrer");
        return;
      case "whoami":
        print([
          { kind: "out", text: "Nithesh Naik: Software Engineer & AI Architect, Bengaluru." },
          { kind: "out", text: "Evaluation Engineer Intern @ Aura Cloud. B.E. CSE, 2026." },
          { kind: "out", text: "Builds multi-agent AI systems, backends and full-stack apps." },
        ]);
        return;
      case "clear":
        setLines([]);
        return;
      case "exit":
      case "quit":
      case "q":
        close();
        return;
      case "sudo":
        print([{ kind: "err", text: "nice try. this incident will be reported 🦆" }]);
        return;
      default:
        print([
          { kind: "err", text: `command not found: ${cmd}. type "help"` },
        ]);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((s) => Math.min(s + 1, Math.max(0, suggestions.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!input && history.length) {
        // shell-style history when nothing is typed
        const i = Math.min(histIdx + 1, history.length - 1);
        setHistIdx(i);
        setInput(history[i]);
      } else {
        setSel((s) => Math.max(s - 1, 0));
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (suggestions[sel]) setInput(suggestions[sel].cmd);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const typed = input.trim();
      const exact = BASE_SUGGESTIONS.some((s) => s.cmd === typed.toLowerCase());
      // run what was typed if it's a full command; otherwise the highlighted suggestion
      const knownVerb = /^(help|\?|home|~|cd|projects?|resume|cv|cinema|movies|films|music|ls|open|cat|theme|email|mail|contact|github|linkedin|whoami|clear|exit|quit|q|sudo)\b/i;
      if (typed && (exact || knownVerb.test(typed) || !suggestions.length)) run(typed);
      else if (suggestions[sel]) run(suggestions[sel].cmd);
    }
  };

  // focus trap: only the input is interactive, keep focus there
  useEffect(() => {
    if (!open) return;
    const keep = (e: FocusEvent) => {
      if (dialogRef.current && !dialogRef.current.contains(e.target as Node)) {
        inputRef.current?.focus();
      }
    };
    document.addEventListener("focusin", keep);
    return () => document.removeEventListener("focusin", keep);
  }, [open]);

  if (!open) return null;

  const accent = isDark ? "#4ade80" : "#16a34a";
  const bg = isDark ? "#0d0d0d" : "#ffffff";
  const border = isDark ? "#1f2937" : "#e5e7eb";
  const textMid = isDark ? "#9ca3af" : "#6b7280";
  const textPri = isDark ? "#e5e7eb" : "#111827";
  const selBg = isDark ? "rgba(74,222,128,0.08)" : "rgba(22,163,74,0.08)";

  return (
    <div
      className="fixed inset-0 flex items-start justify-center px-4 pt-[12vh] font-mono"
      style={{ zIndex: 80 }}
    >
      <div
        className="absolute inset-0"
        style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(3px)" }}
        onClick={close}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-xl rounded-xl overflow-hidden animate-[fadeup_0.18s_ease_forwards]"
        style={{
          background: bg,
          border: `1px solid ${border}`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
        }}
      >
        {/* title bar */}
        <div
          className="flex items-center gap-2 px-4 py-2.5 text-[11px]"
          style={{ borderBottom: `1px solid ${border}`, color: textMid }}
        >
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#ef4444" }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#f59e0b" }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#22c55e" }} />
          </span>
          <span className="ml-2">nithesh@portfolio: ~</span>
          <span className="ml-auto">esc to close</span>
        </div>

        {/* output */}
        <div
          ref={outRef}
          aria-live="polite"
          className="px-4 pt-3 max-h-[38vh] overflow-y-auto text-[12px] leading-relaxed"
        >
          {lines.length === 0 && (
            <p style={{ color: textMid }}>
              type a command, or pick one below. try{" "}
              <span style={{ color: accent }}>help</span>
            </p>
          )}
          {lines.map((l, i) => (
            <p
              key={i}
              className="whitespace-pre-wrap break-words"
              style={{
                color:
                  l.kind === "in" ? textPri : l.kind === "err" ? "#f87171" : textMid,
              }}
            >
              {l.kind === "in" && <span style={{ color: accent }}>$ </span>}
              {l.text}
            </p>
          ))}
        </div>

        {/* input */}
        <div className="flex items-center gap-2 px-4 py-3 text-[13px]">
          <span style={{ color: accent }} aria-hidden="true">
            $
          </span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setHistIdx(-1);
            }}
            onKeyDown={onKeyDown}
            aria-label="Command"
            aria-controls="palette-suggestions"
            aria-activedescendant={
              suggestions[sel] ? `palette-opt-${sel}` : undefined
            }
            role="combobox"
            aria-expanded={suggestions.length > 0}
            aria-autocomplete="list"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="palette-input flex-1 bg-transparent"
            style={{ color: textPri, caretColor: accent }}
            placeholder="help"
          />
        </div>

        {/* suggestions */}
        {suggestions.length > 0 && (
          <ul
            id="palette-suggestions"
            role="listbox"
            aria-label="Suggestions"
            className="pb-2 text-[12px]"
            style={{ borderTop: `1px solid ${border}` }}
          >
            {suggestions.map((s, i) => (
              <li
                key={s.cmd}
                id={`palette-opt-${i}`}
                role="option"
                aria-selected={i === sel}
                onMouseEnter={() => setSel(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  run(s.cmd);
                }}
                className="flex items-center justify-between gap-4 px-4 py-1.5 cursor-pointer"
                style={{ background: i === sel ? selBg : "transparent" }}
              >
                <span style={{ color: i === sel ? accent : textPri }}>
                  {i === sel ? "› " : "  "}
                  {s.cmd}
                </span>
                <span className="truncate" style={{ color: textMid }}>
                  {s.hint}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div
          className="px-4 py-2 text-[10px] flex gap-4 flex-wrap"
          style={{ borderTop: `1px solid ${border}`, color: textMid }}
        >
          <span>↑↓ navigate</span>
          <span>tab complete</span>
          <span>↵ run</span>
        </div>
      </div>
    </div>
  );
}
