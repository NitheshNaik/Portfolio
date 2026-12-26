"use client";

import { useState, useEffect, useRef } from "react";
import Header from "./header";
import Link from "next/link";
import { MINT } from "../lib/pops";
import { FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";

const TECHS = [
  "Java",
  "Python",
  "JavaScript",
  "React.js",
  "Next.js",
  "Node.js",
  "MongoDB",
];

const EXPERIENCES = [
  {
    id: "auracloud",
    company: "Aura Cloud",
    url: "https://www.auracloud.com/",
    location: "Bangalore",
    role: "Evaluation Engineer Intern",
    period: "Nov 2026 – Present",
    current: true,
    points: [
      "Building AI-based evaluation frameworks for validating code and platform features.",
      "Designing evaluation scenarios and automating test harnesses and pipelines for repeatable, at-scale evaluation.",
      "Diagnosing failures, classifying failure modes, and driving issues to closure through cross-functional collaboration.",
    ],
  },
  {
    id: "xcelerator",
    company: "Xcelerator",
    url: "https://xcelerator.in/",
    location: "Bengaluru",
    role: "Product Development Intern",
    period: "Jan 2026 – Apr 2026",
    current: false,
    points: [
      "Built NammaDiscover, a map-based full-stack MERN tourism platform with verified video uploads for Karnataka's hidden gems.",
      "Designed and implemented a complete video lifecycle (upload, processing, storage, playback) with Cloudinary and FFmpeg.",
      "Used geospatial MongoDB queries and aggregation pipelines for location-based recommendations with Mapbox interactive maps.",
    ],
  },
];

const sectionLabel = (name: string) => `// ${name}`;

function useTypewriter(text: string, speed = 80, startDelay = 400) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let i = 0;
    let interval: ReturnType<typeof setInterval> | undefined;
    setDisplayed("");
    setDone(false);
    const timeout = setTimeout(() => {
      interval = setInterval(() => {
        setDisplayed(text.slice(0, i + 1));
        i++;
        if (i >= text.length) {
          clearInterval(interval);
          setDone(true);
        }
      }, speed);
    }, startDelay);
    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, [text, speed, startDelay]);

  return { displayed, done };
}

function useInView(threshold = 0.15) {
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

function EducationCard({
  period,
  title,
  subtitle,
  detail,
  isDark,
  accent,
  textMid,
}: {
  period: string;
  title: string;
  subtitle: string;
  detail: string;
  isDark: boolean;
  accent: string;
  textMid: string;
}) {
  const bodyText = isDark ? textMid : "#4b5563";
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: isDark ? "#111" : MINT.bg,
        border: `1px solid ${
          hovered
            ? isDark
              ? "#2a2a2a"
              : accent
            : isDark
              ? "#1a1a1a"
              : `${MINT.border}99`
        }`,
        borderRadius: "12px",
        padding: "1.1rem 1.25rem",
        transition: "border-color 0.15s, transform 0.15s",
        transform: hovered ? "translateY(-1px)" : "none",
        cursor: "default",
      }}
      className="mb-4 last:mb-0"
    >
      <p
        className="text-[10px] tracking-[0.2em] mb-2"
        style={{ color: isDark ? accent : MINT.text }}
      >
        {period}
      </p>
      <h3
        className="text-base font-medium mb-1 leading-snug"
        style={{ color: isDark ? "#e5e7eb" : "#111827" }}
      >
        {title}
      </h3>
      <p className="text-sm mb-2" style={{ color: bodyText }}>
        {subtitle}
      </p>
      <p className="text-xs leading-relaxed" style={{ color: bodyText }}>
        {detail}
      </p>
    </div>
  );
}

export default function HomePage() {
  const allIds = EXPERIENCES.map((e) => e.id);
  const [openSet, setOpenSet] = useState<Set<string>>(new Set(allIds));
  const [isDark, setIsDark] = useState(false);
  const { displayed, done } = useTypewriter("Nithesh Naik", 90, 500);

  useEffect(() => {
    const html = document.documentElement;
    const update = () => {
      const dark = html.classList.contains("dark");
      setIsDark(dark);
      document.body.style.backgroundColor = dark ? "#0a0a0a" : "#f9fafb";
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const toggle = (id: string) => {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const accent = isDark ? "#4ade80" : "#15803d";
  const divider = isDark ? "#1f2937" : "#e5e7eb";
  const textPri = isDark ? "#f0f0f0" : "#111827";
  const textMid = isDark ? "#9ca3af" : "#4b5563";
  const dotLine = isDark ? "#1f2937" : "#e5e7eb";

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      <div className="relative" style={{ zIndex: 1 }}>
        <Header />

        <main id="main" className="flex justify-center px-4 pt-36 pb-24 sm:px-10 md:px-16 lg:px-32">
          <div className="w-full max-w-3xl font-mono">
            {/* ── HERO ── */}
            <section className="mb-16">
              <p
                className="text-sm mb-4 opacity-0 animate-[fadeup_0.4s_ease_0.2s_forwards]"
                style={{ color: accent }}
              >
                $ whoami
              </p>

              <h1
                className="text-4xl sm:text-5xl font-normal mb-4 leading-tight"
                style={{ color: textPri }}
              >
                <span
                  className={`inline-block overflow-hidden whitespace-nowrap border-r-2 pr-1 ${
                    done ? "animate-[blink_0.9s_step-end_infinite]" : ""
                  }`}
                  style={{ borderColor: accent }}
                >
                  {displayed}
                </span>
              </h1>

              <p
                className="text-sm mb-5 opacity-0 animate-[fadeup_0.5s_ease_1.8s_forwards]"
                style={{ color: accent }}
              >
                Software Engineer &amp; AI Architect
              </p>

              <p
                className="text-sm leading-relaxed max-w-lg mb-8 opacity-0 animate-[fadeup_0.5s_ease_2.1s_forwards]"
                style={{ color: textMid }}
              >
                I build cool software, mess around with multi-agent AI and
                backends, and ship real stuff. Bengaluru-based dev at heart. <br/>  I completed my B.E. in Computer Science and I&apos;m
                currently an Evaluation Engineer Intern at{" "}
                <a
                  href="https://www.auracloud.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: accent }}
                  className="hover:opacity-75 transition-opacity"
                >
                  Aura Cloud
                </a>
                . Explore my{" "}
                <Link
                  href="/project"
                  style={{ color: accent }}
                  className="hover:opacity-75 transition-opacity"
                >
                  projects
                </Link>{" "}
                here.
              </p>

              <div className="flex gap-3 flex-wrap opacity-0 animate-[fadeup_0.5s_ease_2.4s_forwards]">
                <Link
                  href="/project"
                  className="px-5 py-2 text-sm rounded transition-opacity hover:opacity-75"
                  style={{
                    border: `1px solid ${accent}`,
                    background: isDark ? "transparent" : MINT.bg,
                    color: isDark ? accent : MINT.text,
                  }}
                >
                  View Projects →
                </Link>
                <Link
                  href="/resume"
                  className="px-5 py-2 text-sm rounded transition-opacity hover:opacity-75"
                  style={{
                    border: `1px solid ${isDark ? "#374151" : MINT.border}`,
                    background: isDark ? "transparent" : MINT.bg,
                    color: isDark ? textMid : MINT.text,
                  }}
                >
                  Resume
                </Link>
              </div>
            </section>

            <div
              className="mb-12"
              style={{ borderTop: `1px solid ${divider}` }}
            />

            {/* ── TECHNOLOGIES ── */}
            <FadeSection>
              <section className="mb-12">
                <p
                  className="text-[10px] tracking-[0.25em] mb-4"
                  style={{ color: accent }}
                >
                  {sectionLabel("TECHNOLOGIES")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {TECHS.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1.5 text-xs rounded-full"
                      style={{
                        border: `1px solid ${isDark ? "#2a2a2a" : MINT.border}`,
                        background: isDark ? "#111" : MINT.bg,
                        color: isDark ? "#d1d5db" : MINT.text,
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </section>
            </FadeSection>

            <div
              className="mb-12"
              style={{ borderTop: `1px solid ${divider}` }}
            />

            {/* ── ABOUT ── */}
            <FadeSection>
              <section className="mb-12">
                <p
                  className="text-[10px] tracking-[0.25em] mb-4"
                  style={{ color: accent }}
                >
                  {sectionLabel("ABOUT")}
                </p>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: textMid }}
                >
                  Outside of building things, I spend a lot of time watching movies,
                  series, and travel vlogs, plus discovering new artists and
                  music. I enjoy gaming as well, though I don&apos;t play much
                  these days. When I&apos;m out and about, I&apos;m usually
                  tuning into tech videos or cinematography.
                </p>
              </section>
            </FadeSection>

            <div
              className="mb-12"
              style={{ borderTop: `1px solid ${divider}` }}
            />

            {/* ── EXPERIENCE ── */}
            <FadeSection>
              <section className="mb-12">
                <p
                  className="text-[10px] tracking-[0.25em] mb-8"
                  style={{ color: accent }}
                >
                  {sectionLabel("EXPERIENCE")}
                </p>

                <div className="flex flex-col">
                  {EXPERIENCES.map((exp, idx) => {
                    const isOpen = openSet.has(exp.id);
                    const isLast = idx === EXPERIENCES.length - 1;
                    const dotFill =
                      exp.current || isOpen ? accent : "transparent";
                    const dotBorder =
                      exp.current || isOpen
                        ? accent
                        : isDark
                          ? "#374151"
                          : "#d1d5db";

                    return (
                      <div key={exp.id} className="flex gap-5">
                        <div
                          className="flex flex-col items-center"
                          style={{ width: 16, flexShrink: 0 }}
                        >
                          <div
                            className="mt-1 rounded-full border-2 flex-shrink-0 transition-all duration-200"
                            style={{
                              width: 10,
                              height: 10,
                              borderColor: dotBorder,
                              backgroundColor: dotFill,
                            }}
                          />
                          {!isLast && (
                            <div
                              className="flex-1 w-px mt-1"
                              style={{
                                minHeight: 28,
                                backgroundColor: dotLine,
                              }}
                            />
                          )}
                        </div>

                        <div className="pb-8 flex-1 min-w-0">
                          <div
                            onClick={() => toggle(exp.id)}
                            className="w-full text-left cursor-pointer"
                            role="button"
                            tabIndex={0}
                            aria-expanded={isOpen}
                            aria-label={`${exp.company}, ${exp.role}. ${isOpen ? "Hide" : "Show"} details`}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                toggle(exp.id);
                              }
                            }}
                          >
                            <div className="flex items-center gap-2.5 flex-wrap">
                              {exp.url ? (
                                <a
                                  href={exp.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-base font-medium transition-opacity hover:opacity-75"
                                  style={{
                                    color:
                                      exp.current || isOpen
                                        ? accent
                                        : isDark
                                          ? "#e5e7eb"
                                          : "#1f2937",
                                  }}
                                >
                                  {exp.company}
                                </a>
                              ) : (
                                <span
                                  className="text-base font-medium transition-colors duration-200"
                                  style={{
                                    color:
                                      exp.current || isOpen
                                        ? accent
                                        : isDark
                                          ? "#e5e7eb"
                                          : "#1f2937",
                                  }}
                                >
                                  {exp.company}
                                </span>
                              )}

                              {exp.current && (
                                <>
                                  <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                                  </span>
                                  <span
                                    className="text-xs italic"
                                    style={{ color: accent }}
                                  >
                                    Current
                                  </span>
                                </>
                              )}
                            </div>

                            <p
                              className="text-xs mt-1"
                              style={{ color: isDark ? "#9ca3af" : "#4b5563" }}
                            >
                              {exp.role} · {exp.period} · {exp.location}
                            </p>
                          </div>

                          {isOpen && (
                            <ul className="mt-3 space-y-2">
                              {exp.points.map((pt, i) => (
                                <li
                                  key={i}
                                  className="flex items-start gap-2 text-sm"
                                  style={{ color: textMid }}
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
                                      stroke={accent}
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p
                  className="text-sm mt-2"
                  style={{ color: isDark ? "#4b5563" : "#6b7280" }}
                >
                  ...and there&apos;s a lot more on the horizon.
                </p>
              </section>
            </FadeSection>

            <div
              className="mb-12"
              style={{ borderTop: `1px solid ${divider}` }}
            />

            {/* ── EDUCATION ── */}
            <FadeSection>
              <section className="mb-12">
                <p
                  className="text-[10px] tracking-[0.25em] mb-4"
                  style={{ color: accent }}
                >
                  {sectionLabel("EDUCATION")}
                </p>

                <EducationCard
                  period="2022 – 2026"
                  title="B.E. in Computer Science and Engineering"
                  subtitle="Sambhram Institute of Technology, Bangalore · CGPA 8.55"
                  detail="Coursework: Data Structures, Web Development, Operating Systems, Database Management, OOP, Cloud Computing"
                  isDark={isDark}
                  accent={accent}
                  textMid={textMid}
                />

                <EducationCard
                  period="2020 – 2022"
                  title="Pre-University (Class XII) — Science (PCMB)"
                  subtitle="M.E.S P.U College, Sirsi, Karnataka · 82%"
                  detail="Board: Karnataka State Pre-University Board (KSEEB)"
                  isDark={isDark}
                  accent={accent}
                  textMid={textMid}
                />
              </section>
            </FadeSection>

            <div
              className="mb-12"
              style={{ borderTop: `1px solid ${divider}` }}
            />

            {/* ── CONTACT ── */}
            <FadeSection>
              <section className="text-center">
                <p className="text-sm mb-1" style={{ color: isDark ? "#9ca3af" : "#4b5563" }}>
                  Based in Bengaluru —
                </p>
                <p className="text-sm mb-8" style={{ color: textMid }}>
                  feel free to reach out for coffee or collaboration.
                </p>

                <hr
                  className="w-10 mx-auto mb-8"
                  style={{ borderColor: isDark ? "#2a2a2a" : "#e5e7eb" }}
                />

                <p
                  className="text-[10px] tracking-[0.25em] uppercase mb-5"
                  style={{ color: isDark ? "#374151" : "#6b7280" }}
                >
                  Find Me On
                </p>

                <div className="flex justify-center gap-10 mb-10">
                  {[
                    {
                      Icon: FaGithub,
                      label: "GitHub",
                      href: "https://github.com/NitheshNaik",
                    },
                    {
                      Icon: FaEnvelope,
                      label: "Email",
                      href: "mailto:nitheshbnaik@gmail.com",
                    },
                    {
                      Icon: FaLinkedin,
                      label: "LinkedIn",
                      href: "https://www.linkedin.com/in/nitheshnaik/",
                    },
                  ].map(({ Icon, label, href }) => (
                    <a
                      key={label}
                      href={href}
                      target={href.startsWith("mailto") ? undefined : "_blank"}
                      rel={
                        href.startsWith("mailto")
                          ? undefined
                          : "noopener noreferrer"
                      }
                      className="flex flex-col items-center gap-2 group"
                    >
                      <Icon
                        size={22}
                        className="transition-colors duration-200 group-hover:opacity-100"
                        style={{ color: isDark ? textMid : MINT.text }}
                      />
                      <span
                        className="text-xs transition-colors duration-200"
                        style={{ color: textMid }}
                      >
                        {label}
                      </span>
                    </a>
                  ))}
                </div>

                <p
                  className="text-xs"
                  style={{ color: isDark ? "#1f2937" : "#6b7280" }}
                >
                  © {new Date().getFullYear()} Nithesh Naik — v1.0.0
                </p>
              </section>
            </FadeSection>
          </div>
        </main>
      </div>
    </div>
  );
}
