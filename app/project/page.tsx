"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Image from "next/image";
import Header from "../components/header";
import { MINT } from "../lib/pops";
import { PROJECTS, FILTERS, type Project } from "../lib/projects";

type FilterId = (typeof FILTERS)[number]["id"];

type Theme = {
  isDark: boolean;
  accent: string;
  textPri: string;
  textMid: string;
  textDim: string;
  divider: string;
};

function useInView(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function FadeSection({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const { ref, inView } = useInView();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ${
        inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
    >
      {children}
    </div>
  );
}

function useCanHover() {
  const [canHover, setCanHover] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setCanHover(mq.matches);
    const h = (e: MediaQueryListEvent) => setCanHover(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return canHover;
}

// ─── Terminal-style placeholder for projects without a screenshot ───────────

function TerminalPreview({ project, t }: { project: Project; t: Theme }) {
  const repo = project.github?.split("github.com/")[1] ?? project.slug;
  return (
    <div
      className="w-full h-full flex flex-col font-mono text-[11px] leading-relaxed p-4"
      style={{
        background: t.isDark ? "#0d0d0d" : "#111827",
        color: "#9ca3af",
      }}
    >
      <div className="flex gap-1.5 mb-3" aria-hidden="true">
        <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#ef4444" }} />
        <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#f59e0b" }} />
        <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#22c55e" }} />
      </div>
      <p>
        <span style={{ color: "#4ade80" }}>$</span> git clone {repo}
      </p>
      <p>
        <span style={{ color: "#4ade80" }}>$</span> cat stack.txt
      </p>
      <p style={{ color: "#e5e7eb" }}>{project.stack.join(" · ")}</p>
      <p>
        <span style={{ color: "#4ade80" }}>$</span>{" "}
        <span className="animate-[blink_0.9s_step-end_infinite] border-r-2 border-current">
          &nbsp;
        </span>
      </p>
    </div>
  );
}

// ─── Live link with screenshot preview on hover / focus ─────────────────────

function LiveLink({
  project,
  t,
  canHover,
}: {
  project: Project;
  t: Theme;
  canHover: boolean;
}) {
  const [show, setShow] = useState(false);

  if (!project.live) return null;
  const preview = canHover && show && project.image;

  return (
    <span className="relative inline-block">
      <a
        href={project.live}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onFocus={() => setShow(true)}
        onBlur={() => setShow(false)}
        className="focus-ring"
        style={{
          fontSize: "11px",
          color: show ? t.accent : t.textDim,
          textDecoration: "none",
          transition: "color 0.15s",
        }}
      >
        &gt; Live Demo
        <span className="sr-only"> for {project.title} (opens in a new tab)</span>
      </a>
      {preview && (
        <span
          role="presentation"
          className="absolute left-0 bottom-full mb-2 block rounded-lg overflow-hidden pointer-events-none animate-[fadeup_0.18s_ease_forwards]"
          style={{
            width: 260,
            aspectRatio: "16 / 10",
            border: `1px solid ${t.isDark ? "#2a2a2a" : "#d1d5db"}`,
            boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
            background: t.isDark ? "#111" : "#fff",
            zIndex: 20,
          }}
        >
          <Image
            src={project.image!}
            alt=""
            fill
            sizes="260px"
            className="object-cover object-top"
          />
          <span
            className="absolute bottom-0 left-0 right-0 px-2 py-1 font-mono text-[9px] truncate"
            style={{ background: "rgba(0,0,0,0.75)", color: "#d1d5db" }}
          >
            {project.live.replace(/^https?:\/\//, "").replace(/\/$/, "")}
          </span>
        </span>
      )}
    </span>
  );
}

// ─── Card ────────────────────────────────────────────────────────────────────

function ProjectCard({
  project,
  t,
  index,
  canHover,
  onOpen,
}: {
  project: Project;
  t: Theme;
  index: number;
  canHover: boolean;
  onOpen: (p: Project, trigger: HTMLElement | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const detailsRef = useRef<HTMLButtonElement>(null);
  const hasLiveDemo = Boolean(project.live && project.live.trim().length > 0);

  const linkStyle = {
    fontSize: "11px",
    color: t.textDim,
    textDecoration: "none",
    transition: "color 0.15s",
  } as const;
  const hoverOn = (e: React.MouseEvent<HTMLElement>) =>
    (e.currentTarget.style.color = t.accent);
  const hoverOff = (e: React.MouseEvent<HTMLElement>) =>
    (e.currentTarget.style.color = t.textDim);

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onOpen(project, detailsRef.current)}
      aria-labelledby={`proj-${project.slug}`}
      className="project-card"
      style={{
        gridColumn: project.span === "wide" ? "span 2" : "span 1",
        background: t.isDark ? "#111" : MINT.bg,
        border: `1px solid ${
          hovered
            ? t.isDark
              ? "#2a2a2a"
              : t.accent
            : t.isDark
              ? "#1a1a1a"
              : `${MINT.border}99`
        }`,
        borderRadius: "12px",
        padding: "1.1rem 1.25rem",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        minHeight: "130px",
        transition: "border-color 0.15s, transform 0.15s",
        transform: hovered ? "translateY(-1px)" : "none",
        cursor: "pointer",
        // "backwards" fill: hidden during the stagger delay, then releases
        // transform so the hover lift still works
        animation: `fadeup 0.35s ease ${Math.min(index * 40, 400)}ms backwards`,
      }}
    >
      {/* Top */}
      <div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flexWrap: "wrap",
            marginBottom: "6px",
          }}
        >
          <h2
            id={`proj-${project.slug}`}
            style={{
              fontSize: "13px",
              fontWeight: 500,
              color: t.isDark ? "#e5e7eb" : "#111827",
            }}
          >
            {project.title}
          </h2>

          {/* Green dot rule: show pulsing status dot ONLY if project has live demo URL */}
          {hasLiveDemo && (
            <span
              style={{
                position: "relative",
                display: "inline-flex",
                width: 8,
                height: 8,
              }}
              title="Live Demo Available"
            >
              <span className="sr-only">(live)</span>
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  background: "#4ade80",
                  opacity: 0.75,
                  animation: "ping 1.5s cubic-bezier(0,0,0.2,1) infinite",
                }}
              />
              <span
                style={{
                  position: "relative",
                  borderRadius: "50%",
                  width: 8,
                  height: 8,
                  background: "#22c55e",
                }}
              />
            </span>
          )}
        </div>

        {/* Category Tag */}
        {project.category && (
          <div style={{ marginBottom: "8px" }}>
            <span
              style={{
                fontSize: "10px",
                letterSpacing: "0.03em",
                padding: "1.5px 7px",
                borderRadius: "4px",
                background: t.isDark
                  ? "rgba(255, 255, 255, 0.04)"
                  : "rgba(255, 255, 255, 0.7)",
                border: `1px solid ${t.isDark ? "#262626" : MINT.border}`,
                color: t.isDark ? t.accent : MINT.text,
                display: "inline-block",
              }}
            >
              {`// ${project.category}`}
            </span>
          </div>
        )}

        <p
          style={{
            fontSize: "12px",
            lineHeight: 1.6,
            color: t.isDark ? t.textMid : t.textDim,
            marginBottom: "12px",
          }}
        >
          {project.desc}
        </p>
      </div>

      {/* Links */}
      <div
        style={{
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          alignItems: "baseline",
        }}
      >
        <button
          ref={detailsRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(project, e.currentTarget);
          }}
          onMouseEnter={hoverOn}
          onMouseLeave={hoverOff}
          aria-haspopup="dialog"
          className="focus-ring"
          style={{
            ...linkStyle,
            background: "none",
            border: "none",
            padding: 0,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          &gt; Details
          <span className="sr-only"> about {project.title}</span>
        </button>
        {project.github && (
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={hoverOn}
            onMouseLeave={hoverOff}
            className="focus-ring"
            style={linkStyle}
          >
            &gt; GitHub
            <span className="sr-only">
              {" "}
              repository for {project.title} (opens in a new tab)
            </span>
          </a>
        )}
        <LiveLink project={project} t={t} canHover={canHover} />
      </div>
    </article>
  );
}

// ─── Detail panel (drawer on desktop, bottom sheet on mobile) ───────────────

function DetailPanel({
  project,
  t,
  onClose,
}: {
  project: Project | null;
  t: Theme;
  onClose: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [shown, setShown] = useState<Project | null>(project);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // move keyboard focus into the panel once it's on screen
  useEffect(() => {
    if (visible) closeRef.current?.focus({ preventScroll: true });
  }, [visible]);

  // keep the last project rendered while the close animation plays
  useEffect(() => {
    if (project) {
      setShown(project);
      const id = requestAnimationFrame(() =>
        requestAnimationFrame(() => setVisible(true)),
      );
      return () => cancelAnimationFrame(id);
    }
    setVisible(false);
    const tm = setTimeout(() => setShown(null), 300);
    return () => clearTimeout(tm);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      // keep Tab focus inside the panel
      if (e.key === "Tab" && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [project, onClose]);

  if (!shown) return null;
  const p = shown;
  const chipBorder = t.isDark ? "#262626" : "#e5e7eb";

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 60,
          background: "rgba(0,0,0,0.55)",
          backdropFilter: "blur(2px)",
          opacity: visible ? 1 : 0,
          transition: "opacity 0.3s ease",
        }}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        className={`detail-panel font-mono ${visible ? "is-open" : ""}`}
        style={{
          background: t.isDark ? "#0d0d0d" : "#fff",
          borderColor: t.isDark ? "#1f2937" : "#e5e7eb",
        }}
      >
        {/* header bar */}
        <div
          className="flex items-center justify-between px-5 py-3 sticky top-0 z-10"
          style={{
            background: t.isDark
              ? "rgba(13,13,13,0.92)"
              : "rgba(255,255,255,0.94)",
            backdropFilter: "blur(8px)",
            borderBottom: `1px solid ${t.divider}`,
          }}
        >
          <span className="text-xs" style={{ color: t.accent }}>
            $ cat ./projects/{p.slug}
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="focus-ring text-xs px-2 py-1 rounded hover:opacity-75 transition-opacity"
            style={{ color: t.textMid, border: `1px solid ${chipBorder}` }}
            aria-label="Close project details"
          >
            esc ✕
          </button>
        </div>

        <div className="px-5 pt-5 pb-10">
          {/* preview */}
          <div
            className="relative w-full rounded-lg overflow-hidden mb-5"
            style={{
              aspectRatio: "16 / 10",
              border: `1px solid ${chipBorder}`,
            }}
          >
            {p.image ? (
              <Image
                src={p.image}
                alt={`Screenshot of ${p.title}`}
                fill
                sizes="(max-width: 640px) 100vw, 480px"
                className="object-cover object-top"
              />
            ) : (
              <TerminalPreview project={p} t={t} />
            )}
          </div>

          <h2
            id="detail-title"
            className="text-xl mb-2"
            style={{ color: t.textPri, fontWeight: 400 }}
          >
            {p.title}
          </h2>
          <span
            className="inline-block mb-4"
            style={{
              fontSize: "10px",
              padding: "1.5px 7px",
              borderRadius: "4px",
              border: `1px solid ${chipBorder}`,
              color: t.accent,
            }}
          >
            {`// ${p.category}`}
          </span>

          <p
            className="text-[13px] leading-relaxed mb-6"
            style={{ color: t.textMid }}
          >
            {p.desc}
          </p>

          <p
            className="text-[10px] tracking-[0.25em] mb-3"
            style={{ color: t.accent }}
          >
            {"// STACK"}
          </p>
          <ul className="flex flex-wrap gap-2 mb-6" aria-label="Tech stack">
            {p.stack.map((s) => (
              <li
                key={s}
                className="px-2.5 py-1 text-[11px] rounded-full"
                style={{
                  border: `1px solid ${t.isDark ? chipBorder : MINT.border}`,
                  background: t.isDark ? "#111" : MINT.bg,
                  color: t.isDark ? "#d1d5db" : MINT.text,
                }}
              >
                {s}
              </li>
            ))}
          </ul>

          <p
            className="text-[10px] tracking-[0.25em] mb-3"
            style={{ color: t.accent }}
          >
            {"// HIGHLIGHTS"}
          </p>
          <ul className="space-y-2 mb-8">
            {p.highlights.map((h) => (
              <li
                key={h}
                className="flex items-start gap-2 text-[12px] leading-relaxed"
                style={{ color: t.textMid }}
              >
                <svg
                  className="shrink-0"
                  style={{ marginTop: 6 }}
                  width="8"
                  height="8"
                  viewBox="0 0 8 8"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 1L6 4L2 7"
                    stroke={t.accent}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{h}</span>
              </li>
            ))}
          </ul>

          <div className="flex gap-3 flex-wrap">
            {p.live && (
              <a
                href={p.live}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring px-4 py-2 text-xs rounded transition-opacity hover:opacity-75"
                style={{ border: `1px solid ${t.accent}`, color: t.accent }}
              >
                Live Demo ↗
              </a>
            )}
            {p.github && (
              <a
                href={p.github}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring px-4 py-2 text-xs rounded transition-opacity hover:opacity-75"
                style={{
                  border: `1px solid ${t.isDark ? "#374151" : "#d1d5db"}`,
                  color: t.textMid,
                }}
              >
                GitHub ↗
              </a>
            )}
          </div>
          {p.liveNote && (
            <p className="text-[10px] mt-3" style={{ color: t.textDim }}>
              * {p.liveNote}
            </p>
          )}
        </div>
      </div>
    </>
  );
}

function matchesFilter(p: Project, id: FilterId) {
  if (id === "all") return true;
  if (id === "live") return Boolean(p.live);
  return p.tags.includes(id);
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function Projects() {
  const [isDark, setIsDark] = useState(false);
  const [filter, setFilter] = useState<FilterId>("all");
  const [open, setOpen] = useState<Project | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const canHover = useCanHover();

  useEffect(() => {
    const html = document.documentElement;
    const update = () => {
      setIsDark(html.classList.contains("dark"));
      document.body.style.backgroundColor = html.classList.contains("dark")
        ? "#0a0a0a"
        : "#f9fafb";
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  // Deep links: /project#nexus-agent opens that project's panel
  useEffect(() => {
    const fromHash = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      setOpen(PROJECTS.find((x) => x.slug === slug) ?? null);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const openProject = useCallback(
    (p: Project, trigger: HTMLElement | null) => {
      triggerRef.current = trigger;
      setOpen(p);
      history.replaceState(null, "", `#${p.slug}`);
    },
    [],
  );

  const closeProject = useCallback(() => {
    setOpen(null);
    history.replaceState(null, "", window.location.pathname);
    // return focus to whatever opened the panel
    setTimeout(() => triggerRef.current?.focus({ preventScroll: true }), 0);
  }, []);

  const t: Theme = {
    isDark,
    accent: isDark ? "#4ade80" : "#15803d",
    divider: isDark ? "#1f2937" : "#e5e7eb",
    textPri: isDark ? "#f0f0f0" : "#111827",
    textMid: isDark ? "#9ca3af" : "#4b5563",
    // slightly brighter than before so small link text meets contrast guidelines
    textDim: isDark ? "#6b7280" : "#4b5563",
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const f of FILTERS)
      c[f.id] = PROJECTS.filter((p) => matchesFilter(p, f.id)).length;
    return c;
  }, []);

  const visible = useMemo(
    () => PROJECTS.filter((p) => matchesFilter(p, filter)),
    [filter],
  );

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      {/* Bento grid + panel styles */}
      <style>{`
        @keyframes ping {
          75%, 100% { transform: scale(2); opacity: 0; }
        }

        /* 2-col bento on sm+ screens */
        .bento-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          grid-auto-flow: dense;
        }

        /* On mobile (< 480px): single column, wide cards fill full width */
        @media (max-width: 479px) {
          .bento-grid {
            grid-template-columns: 1fr;
          }
          /* Override inline gridColumn: span 2 */
          .bento-grid > * {
            grid-column: span 1 !important;
          }
        }

        .project-card:focus-within {
          border-color: ${t.accent}66 !important;
        }

        /* Detail panel: right drawer on desktop, bottom sheet on mobile */
        .detail-panel {
          position: fixed;
          z-index: 61;
          overflow-y: auto;
          overscroll-behavior: contain;
          transition: transform 0.32s cubic-bezier(0.4,0,0.2,1);
          top: 0; right: 0; bottom: 0;
          width: min(520px, 100vw);
          border-left: 1px solid;
          transform: translateX(100%);
        }
        .detail-panel.is-open { transform: translateX(0); }
        @media (max-width: 639px) {
          .detail-panel {
            top: auto; left: 0; right: 0; bottom: 0;
            width: 100%;
            max-height: 88vh;
            border-left: none;
            border-top: 1px solid;
            border-radius: 18px 18px 0 0;
            transform: translateY(100%);
          }
          .detail-panel.is-open { transform: translateY(0); }
        }
      `}</style>

      <Header />

      <main id="main" className="flex justify-center px-4 pt-36 pb-24 sm:px-10 md:px-16 lg:px-32">
        <div className="w-full max-w-3xl font-mono">
          {/* Hero */}
          <section style={{ marginBottom: "3.5rem" }}>
            <p
              style={{
                fontSize: "13px",
                color: t.accent,
                marginBottom: "1rem",
                opacity: 0,
                animation: "fadeup 0.4s ease 0.2s forwards",
              }}
            >
              $ ls ./projects
            </p>
            <h1
              style={{
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
                fontWeight: 400,
                lineHeight: 1.15,
                color: t.textPri,
                marginBottom: "1rem",
                opacity: 0,
                animation: "fadeup 0.5s ease 0.5s forwards",
              }}
            >
              Projects
            </h1>
            <p
              style={{
                fontSize: "13px",
                lineHeight: 1.7,
                maxWidth: "440px",
                color: t.textMid,
                opacity: 0,
                animation: "fadeup 0.5s ease 0.8s forwards",
              }}
            >
              A collection of things I&apos;ve built or currently maintain —
              across AI systems, distributed backends, and full-stack applications.
            </p>
          </section>

          <div
            style={{
              borderTop: `1px solid ${t.divider}`,
              marginBottom: "2rem",
            }}
          />

          {/* Filters */}
          <div
            role="group"
            aria-label="Filter projects"
            className="flex flex-wrap gap-2 mb-6"
            style={{ opacity: 0, animation: "fadeup 0.5s ease 1s forwards" }}
          >
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.id)}
                  className="focus-ring text-[11px] px-2.5 py-1 rounded-full border transition-colors cursor-pointer hover:opacity-80"
                  style={{
                    borderColor: isDark
                      ? active
                        ? t.accent
                        : "#2a2a2a"
                      : active
                        ? MINT.text
                        : MINT.border,
                    background: isDark
                      ? active
                        ? `${t.accent}18`
                        : "#111"
                      : active
                        ? MINT.bg
                        : "#fff",
                    color: isDark
                      ? active
                        ? t.accent
                        : t.textMid
                      : MINT.text,
                  }}
                >
                  [{f.label}] <span style={{ opacity: 0.6 }}>{counts[f.id]}</span>
                </button>
              );
            })}
          </div>

          <p className="sr-only" aria-live="polite">
            Showing {visible.length} project{visible.length === 1 ? "" : "s"}
          </p>

          <FadeSection>
            <section style={{ marginBottom: "2.5rem" }}>
              {/* key on filter re-runs the staggered entrance animation */}
              <div className="bento-grid" key={filter}>
                {visible.map((p, i) => (
                  <ProjectCard
                    key={p.slug}
                    project={p}
                    t={t}
                    index={i}
                    canHover={canHover}
                    onOpen={openProject}
                  />
                ))}
              </div>
            </section>
          </FadeSection>

          <FadeSection>
            <p style={{ fontSize: "12px", color: t.textDim }}>
              ...and there&apos;s a lot more on the horizon.
            </p>
          </FadeSection>
        </div>
      </main>

      <DetailPanel project={open} t={t} onClose={closeProject} />
    </div>
  );
}
