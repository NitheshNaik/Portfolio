"use client";

import { useState, useEffect, useRef } from "react";
import Header from "../components/header";

type Project = {
  title: string;
  category: string;
  desc: string;
  github?: string;
  live?: string;
  badge?: string;
  active?: boolean;
  span?: "wide" | "tall" | "normal";
};

const PROJECTS: Project[] = [
  {
    title: "Nexus-Agent",
    category: "AI / Multi-Agent",
    desc: "Autonomous AI career platform with coordinating agents (Scout, Matchmaker, Tailor, Critic), LlamaIndex RAG, and local PII redaction layer.",
    github: "https://github.com/NitheshNaik/nexus-agent",
    badge: "FEATURED",
    active: true,
    span: "wide",
  },
  {
    title: "MailGun",
    category: "Backend / Distributed Systems",
    desc: "Event-driven, distributed bulk email engine with Express API and BullMQ worker communicating via Redis pub/sub and multi-provider SMTP rotation.",
    github: "https://github.com/NitheshNaik/mailgun-bulk-email",
    badge: "SYSTEMS",
    active: true,
    span: "wide",
  },
  {
    title: "Smart Expense Tracker API",
    category: "Backend / Take-home Build",
    desc: "Production-ready REST API for personal expense management built with FastAPI, Pytest test suite, and GitHub Actions CI pipeline.",
    github: "https://github.com/NitheshNaik/smart-expense-tracker",
  },
  {
    title: "NammaDiscover",
    category: "Full-Stack Web / Internship",
    desc: "Hyper-local Karnataka tourism platform featuring verified video lifecycle (Cloudinary & FFmpeg), Mapbox interactive maps, and geospatial queries.",
    github: "https://github.com/NitheshNaik/namma-discover",
    live: "https://namma-discover.vercel.app",
    badge: "FEATURED",
    active: true,
    span: "wide",
  },
  {
    title: "Event Judging & Management System",
    category: "Full-Stack Web / Real-Time Systems",
    desc: "Real-time scoring and coordination platform for large competitions handling 1,000+ participants across dynamic multi-judge evaluation rooms.",
    github: "https://github.com/NitheshNaik/event-judging-system",
  },
  {
    title: "SafeHer",
    category: "Full-Stack Web / Social Impact",
    desc: "Real-time women's safety web app featuring one-trigger SOS alerts, live geolocation streaming via Socket.io, and emergency contact messaging.",
    github: "https://github.com/NitheshNaik/safe-her",
  },
  {
    title: "Vriddhi",
    category: "Mobile / Offline-First App",
    desc: "Offline-first inventory and billing ledger for shopkeepers and small vendors with local sync to MongoDB, visual analytics, and digital receipts.",
    github: "https://github.com/NitheshNaik/vriddhi",
    live: "https://vriddhi-mauve.vercel.app/",
    badge: "MOBILE",
    span: "wide",
  },
  {
    title: "Zerodha Clone",
    category: "Frontend / FinTech UI",
    desc: "High-fidelity FinTech trading dashboard featuring Redux Toolkit state streaming, candlestick charting, and order execution simulations.",
    github: "https://github.com/NitheshNaik/zerodha-clone",
  },
  {
    title: "Netflix Clone",
    category: "Frontend / UI Engineering",
    desc: "Fluid media streaming frontend powered by the TMDB API, featuring lazy-loading asset blurring and custom Framer Motion sliders.",
    github: "https://github.com/NitheshNaik/netflix-clone",
  },
  {
    title: "Vehicle Rental System",
    category: "Java OOP / Systems",
    desc: "Object-oriented Java application modeling polymorphic vehicle rentals, cost calculation algorithms, and vehicle reservation management.",
    github: "https://github.com/NitheshNaik/vehicle-rental-system",
  },
];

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

function ProjectCard({
  project,
  isDark,
  accent,
  textMid,
  textDim,
}: {
  project: Project;
  isDark: boolean;
  accent: string;
  textMid: string;
  textDim: string;
}) {
  const [hovered, setHovered] = useState(false);
  const hasLiveDemo = Boolean(project.live && project.live.trim().length > 0);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        gridColumn: project.span === "wide" ? "span 2" : "span 1",
        background: isDark ? "#111" : "#fff",
        border: `1px solid ${
          hovered
            ? isDark
              ? "#2a2a2a"
              : "#d1d5db"
            : isDark
              ? "#1a1a1a"
              : "#e5e7eb"
        }`,
        borderRadius: "12px",
        padding: "1.1rem 1.25rem",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        minHeight: "130px",
        transition: "border-color 0.15s, transform 0.15s",
        transform: hovered ? "translateY(-1px)" : "none",
        cursor: "default",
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
          <span
            style={{
              fontSize: "13px",
              fontWeight: 500,
              color: isDark ? "#e5e7eb" : "#111827",
            }}
          >
            {project.title}
          </span>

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
                background: isDark
                  ? "rgba(255, 255, 255, 0.04)"
                  : "rgba(0, 0, 0, 0.03)",
                border: `1px solid ${isDark ? "#262626" : "#e5e7eb"}`,
                color: accent,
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
            color: textMid,
            marginBottom: "12px",
          }}
        >
          {project.desc}
        </p>
      </div>

      {/* Links */}
      <div style={{ display: "flex", gap: "16px" }}>
        {project.github && (
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: "11px",
              color: textDim,
              textDecoration: "none",
              transition: "color 0.15s",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLAnchorElement).style.color = accent)
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLAnchorElement).style.color = textDim)
            }
          >
            &gt; GitHub
          </a>
        )}
        {project.live && (
          <a
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: "11px",
              color: textDim,
              textDecoration: "none",
              transition: "color 0.15s",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLAnchorElement).style.color = accent)
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLAnchorElement).style.color = textDim)
            }
          >
            &gt; Live Demo
          </a>
        )}
      </div>
    </div>
  );
}

export default function Projects() {
  const [isDark, setIsDark] = useState(false);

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

  const accent = isDark ? "#4ade80" : "#16a34a";
  const divider = isDark ? "#1f2937" : "#e5e7eb";
  const textPri = isDark ? "#f0f0f0" : "#111827";
  const textMid = isDark ? "#9ca3af" : "#6b7280";
  const textDim = isDark ? "#4b5563" : "#9ca3af";

  const sharedProps = {
    isDark,
    accent,
    textMid,
    textDim,
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      {/* Bento grid responsive styles */}
      <style>{`
        @keyframes ping {
          75%, 100% { transform: scale(2); opacity: 0; }
        }
        @keyframes fadeup {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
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
      `}</style>

      <Header />

      <main className="flex justify-center px-4 pt-36 pb-24 sm:px-10 md:px-16 lg:px-32">
        <div className="w-full max-w-3xl font-mono">
          {/* Hero */}
          <section style={{ marginBottom: "3.5rem" }}>
            <p
              style={{
                fontSize: "13px",
                color: accent,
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
                color: textPri,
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
                color: textMid,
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
              borderTop: `1px solid ${divider}`,
              marginBottom: "2.5rem",
            }}
          />

          <FadeSection>
            <section style={{ marginBottom: "2.5rem" }}>
              <div className="bento-grid">
                {PROJECTS.map((p) => (
                  <ProjectCard
                    key={p.title}
                    project={p}
                    {...sharedProps}
                  />
                ))}
              </div>
            </section>
          </FadeSection>

          <FadeSection>
            <p style={{ fontSize: "12px", color: textDim }}>
              ...and there&apos;s a lot more on the horizon.
            </p>
          </FadeSection>
        </div>
      </main>
    </div>
  );
}
