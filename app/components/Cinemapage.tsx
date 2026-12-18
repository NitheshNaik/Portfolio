// app/components/Cinemapage.tsx
"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import Image from "next/image";
import Header from "./header";
import { remoteImageLoader } from "../lib/imageLoaders";

// ─── types ───────────────────────────────────────────────────────────────────

export interface MovieItem {
  title: string;
  year: string;
  watchedDate?: string;
  addedDate?: string;
  rating?: number | null;
  rewatch?: boolean;
  letterboxdUri: string;
  runtime?: number | null;
  posterUrl: string | null;
  overview?: string;
  genres?: string[];
  tmdbRating?: number | null;
}

export interface MovieStatsData {
  totalLogs: number;
  uniqueFilms: number;
  totalHours: number;
  avgRating: number;
  byYear?: Record<string, number>;
  byMonth?: Record<string, number>;
  byDecade?: Record<string, number>;
  byGenre?: Record<string, number>;
  ratings?: Record<string, number>;
  watchlist: MovieItem[];
  watched: MovieItem[];
}

// ─── helpers ─────────────────────────────────────────────────────────────────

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
      className={`transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
    >
      {children}
    </div>
  );
}

function useIsMobile(breakpoint = 640) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [breakpoint]);
  return isMobile;
}

// ─── constants ───────────────────────────────────────────────────────────────

const SECTION_CONFIG = {
  WATCHED: {
    label: "WATCHED",
    color: "#3b82f6", // blue
    badgeStyle: {
      color: "#60a5fa",
      background: "#172554",
      borderColor: "#1e3a8a",
    },
  },
  WATCHLIST: {
    label: "WATCHLIST",
    color: "#4ade80", // green
    badgeStyle: {
      color: "#4ade80",
      background: "#052e16",
      borderColor: "#14532d",
    },
  },
} as const;

// ─── StatCard ────────────────────────────────────────────────────────────────

function StatCard({
  value,
  label,
  barPct,
  accent,
  isDark,
}: {
  value: string | number;
  label: string;
  barPct?: number;
  accent: string;
  isDark: boolean;
}) {
  const bg = isDark ? "#111" : "#fff";
  const border = isDark ? "#2a2a2a" : "#e5e7eb";
  const textPri = isDark ? "#f0f0f0" : "#111827";
  const textMid = isDark ? "#9ca3af" : "#6b7280";
  const barBg = isDark ? "#1f2937" : "#e5e7eb";
  return (
    <div
      className="rounded-lg p-4 relative"
      style={{ background: bg, border: `1px solid ${border}` }}
    >
      <p className="text-2xl font-medium" style={{ color: textPri }}>
        {value}
      </p>
      <p className="text-[10px] mt-1 tracking-wide" style={{ color: textMid }}>
        {label}
      </p>
      {barPct !== undefined && (
        <div className="mt-3 h-px w-full rounded" style={{ background: barBg }}>
          <div
            className="h-px rounded transition-all duration-1000"
            style={{ width: `${Math.min(barPct, 100)}%`, background: accent }}
          />
        </div>
      )}
    </div>
  );
}

// ─── Mobile bottom sheet ──────────────────────────────────────────────────────

function BottomSheet({
  entry,
  sectionType,
  onClose,
}: {
  entry: MovieItem | null;
  sectionType: "WATCHED" | "WATCHLIST";
  onClose: () => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (entry) {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setVisible(true)),
      );
    } else {
      setVisible(false);
    }
  }, [entry]);

  useEffect(() => {
    document.body.style.overflow = entry ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [entry]);

  // Esc closes the sheet
  useEffect(() => {
    if (!entry) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [entry, onClose]);

  if (!entry) return null;

  const cfg = SECTION_CONFIG[sectionType];
  const statusColor = cfg.color;
  const badgeStyle = cfg.badgeStyle;

  function handleClose() {
    setVisible(false);
    setTimeout(onClose, 300);
  }

  return (
    <>
      {/* backdrop */}
      <div
        onClick={handleClose}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 40,
          background: "rgba(0,0,0,0.65)",
          opacity: visible ? 1 : 0,
          transition: "opacity 0.3s ease",
        }}
      />

      {/* sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${entry.title} details`}
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          background: "#111",
          borderRadius: "18px 18px 0 0",
          borderTop: `1px solid ${statusColor}44`,
          transform: visible ? "translateY(0)" : "translateY(100%)",
          transition: "transform 0.32s cubic-bezier(0.4,0,0.2,1)",
          maxHeight: "85vh",
          overflowY: "auto",
        }}
      >
        {/* drag handle */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "12px 0 6px",
          }}
        >
          <div
            style={{
              width: 36,
              height: 4,
              borderRadius: 2,
              background: "#2a2a2a",
            }}
          />
        </div>

        <div style={{ display: "flex", gap: 16, padding: "8px 20px 36px" }}>
          {/* cover art */}
          <div
            style={{
              width: 96,
              height: 144,
              borderRadius: 10,
              overflow: "hidden",
              flexShrink: 0,
              border: `1px solid ${statusColor}55`,
              position: "relative",
              background: "#181818",
            }}
          >
            {entry.posterUrl ? (
              <Image
                loader={remoteImageLoader}
                src={entry.posterUrl}
                alt={entry.title}
                fill
                sizes="96px"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#555"
                  strokeWidth="1.5"
                >
                  <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                  <line x1="7" y1="2" x2="7" y2="22" />
                  <line x1="17" y1="2" x2="17" y2="22" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <line x1="2" y1="7" x2="7" y2="7" />
                  <line x1="2" y1="17" x2="7" y2="17" />
                  <line x1="17" y1="17" x2="22" y2="17" />
                  <line x1="17" y1="7" x2="22" y2="7" />
                </svg>
                <span className="text-[9px] text-neutral-400 mt-2 font-mono line-clamp-2">
                  {entry.title}
                </span>
              </div>
            )}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: 3,
                background: statusColor,
              }}
            />
          </div>

          {/* info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                fontSize: 15,
                fontWeight: 500,
                color: "#f0f0f0",
                lineHeight: 1.3,
                marginBottom: 2,
              }}
            >
              {entry.title}
            </p>
            <p style={{ fontSize: 11, color: "#777", marginBottom: 8 }}>
              {entry.year}
              {entry.runtime ? ` • ${entry.runtime}m` : ""}
              {entry.watchedDate ? ` • Watched ${entry.watchedDate}` : ""}
              {entry.addedDate ? ` • Added ${entry.addedDate}` : ""}
            </p>

            <span
              style={{
                display: "inline-block",
                fontSize: 10,
                padding: "2px 10px",
                borderRadius: 99,
                border: "1px solid",
                marginBottom: 10,
                ...badgeStyle,
              }}
            >
              {cfg.label}
            </span>

            {entry.genres && entry.genres.length > 0 && (
              <div
                style={{
                  display: "flex",
                  gap: 4,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                {entry.genres.slice(0, 3).map((g) => (
                  <span
                    key={g}
                    style={{
                      fontSize: 10,
                      color: "#888",
                      border: "1px solid #252525",
                      padding: "1px 6px",
                      borderRadius: 4,
                    }}
                  >
                    {g}
                  </span>
                ))}
              </div>
            )}

            {/* Ratings */}
            <div className="flex items-center gap-3 mb-3">
              {typeof entry.rating === "number" && entry.rating > 0 ? (
                <div className="flex items-center gap-1.5">
                  <span
                    style={{
                      fontSize: 18,
                      fontWeight: 500,
                      color: statusColor,
                      lineHeight: 1,
                    }}
                  >
                    ★ {entry.rating}
                  </span>
                  <span style={{ fontSize: 10, color: "#666" }}>/ 5</span>
                </div>
              ) : entry.tmdbRating ? (
                <div className="flex items-center gap-1.5">
                  <span
                    style={{
                      fontSize: 16,
                      fontWeight: 500,
                      color: "#9ca3af",
                      lineHeight: 1,
                    }}
                  >
                    TMDB {entry.tmdbRating}
                  </span>
                  <span style={{ fontSize: 10, color: "#666" }}>/ 10</span>
                </div>
              ) : null}
            </div>

            {/* Overview */}
            {entry.overview && (
              <p
                style={{
                  fontSize: 11,
                  color: "#999",
                  lineHeight: 1.4,
                  marginBottom: 12,
                }}
              >
                {entry.overview}
              </p>
            )}

            {/* Direct Letterboxd button */}
            <a
              href={entry.letterboxdUri}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 11,
                color: statusColor,
                border: `1px solid ${statusColor}55`,
                padding: "4px 10px",
                borderRadius: 6,
                background: `${statusColor}11`,
              }}
            >
              Open in Letterboxd ↗
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── CardBack — the flipped face shown on PC click ───────────────────────────

function CardBack({
  entry,
  sectionType,
}: {
  entry: MovieItem;
  sectionType: "WATCHED" | "WATCHLIST";
}) {
  const cfg = SECTION_CONFIG[sectionType];
  const statusColor = cfg.color;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#0f0f0f",
        border: `1px solid ${statusColor}55`,
        borderRadius: 8,
        transform: "rotateY(180deg)",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* top status bar */}
      <div
        style={{
          height: 3,
          background: statusColor,
          flexShrink: 0,
        }}
      />

      <div
        style={{
          flex: 1,
          padding: "7px 7px 6px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
          minHeight: 0,
        }}
      >
        <div>
          {/* title */}
          <p
            style={{
              fontSize: 9.5,
              fontWeight: 600,
              color: "#f0f0f0",
              lineHeight: 1.25,
              marginBottom: 3,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
            title={entry.title}
          >
            {entry.title}
          </p>

          {/* year & duration */}
          <div
            style={{
              fontSize: 8,
              color: "#888",
              marginBottom: 5,
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <span>{entry.year}</span>
            {entry.runtime ? (
              <>
                <span style={{ color: "#444" }}>•</span>
                <span>{entry.runtime}m</span>
              </>
            ) : null}
          </div>

          {/* divider */}
          <div
            style={{ height: 0.5, background: "#222", marginBottom: 5 }}
          />

          {/* rating */}
          {entry.rating !== null && entry.rating !== undefined && entry.rating > 0 ? (
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 3,
                marginBottom: 5,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: statusColor,
                  lineHeight: 1,
                }}
              >
                ★ {entry.rating}
              </span>
              <span style={{ fontSize: 7, color: "#666" }}>/ 5</span>
            </div>
          ) : entry.tmdbRating ? (
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 3,
                marginBottom: 5,
              }}
            >
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                  color: "#9ca3af",
                  lineHeight: 1,
                }}
              >
                TMDB {entry.tmdbRating}
              </span>
              <span style={{ fontSize: 7, color: "#555" }}>/ 10</span>
            </div>
          ) : (
            <div
              style={{
                fontSize: 7.5,
                color: "#555",
                fontStyle: "italic",
                marginBottom: 5,
              }}
            >
              unrated
            </div>
          )}

          {/* genre tags */}
          {entry.genres && entry.genres.length > 0 && (
            <div
              style={{
                display: "flex",
                gap: 2.5,
                flexWrap: "wrap",
              }}
            >
              {entry.genres.slice(0, 2).map((g) => (
                <span
                  key={g}
                  style={{
                    fontSize: 7,
                    color: "#999",
                    background: "#181818",
                    border: "1px solid #2a2a2a",
                    padding: "1px 4px",
                    borderRadius: 3,
                    lineHeight: 1.2,
                  }}
                >
                  {g}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* footer link */}
        <div
          style={{
            marginTop: "auto",
            paddingTop: 3,
            borderTop: "0.5px solid #1c1c1c",
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
          }}
        >
          <a
            href={entry.letterboxdUri}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            style={{
              fontSize: 7.5,
              color: statusColor,
              textDecoration: "none",
            }}
            className="hover:underline"
          >
            Boxd ↗
          </a>
        </div>
      </div>
    </div>
  );
}

// ─── MovieCard ────────────────────────────────────────────────────────────────

function MovieCard({
  entry,
  sectionType,
  isDark,
  onTap,
  isTouch,
}: {
  entry: MovieItem;
  sectionType: "WATCHED" | "WATCHLIST";
  isDark: boolean;
  onTap: (entry: MovieItem, section: "WATCHED" | "WATCHLIST") => void;
  isTouch: boolean;
}) {
  const [flipped, setFlipped] = useState(false);

  const cfg = SECTION_CONFIG[sectionType];
  const statusColor = cfg.color;

  function handleClick() {
    if (isTouch) {
      onTap(entry, sectionType);
    } else {
      setFlipped((v) => !v);
    }
  }

  return (
    <div
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-pressed={isTouch ? undefined : flipped}
      aria-label={`${entry.title} (${entry.year})${
        typeof entry.rating === "number" && entry.rating > 0
          ? `, rated ${entry.rating} of 5`
          : ""
      }. ${isTouch ? "Show details" : flipped ? "Flip back" : "Flip for details"}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      className="relative w-full aspect-[2/3] sm:w-[88px] sm:h-[132px] sm:aspect-auto flex-shrink-0 cursor-pointer"
      style={{
        perspective: 700,
      }}
    >
      {/* flip container */}
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          transformStyle: "preserve-3d",
          transition: "transform 0.52s cubic-bezier(0.4, 0, 0.2, 1)",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* ── FRONT ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 8,
            overflow: "hidden",
            border: `1px solid ${
              flipped
                ? statusColor + "44"
                : isDark
                  ? "#1e1e1e"
                  : "#e5e7eb"
            }`,
            transition: "border-color 0.15s",
            background: isDark ? "#111" : "#f3f4f6",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
        >
          {entry.posterUrl ? (
            <Image
              loader={remoteImageLoader}
              src={entry.posterUrl}
              alt={entry.title}
              fill
              sizes="(max-width: 640px) 25vw, 88px"
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-neutral-900">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#555"
                strokeWidth="1.5"
              >
                <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                <line x1="7" y1="2" x2="7" y2="22" />
                <line x1="17" y1="2" x2="17" y2="22" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <line x1="2" y1="7" x2="7" y2="7" />
                <line x1="2" y1="17" x2="7" y2="17" />
                <line x1="17" y1="17" x2="22" y2="17" />
                <line x1="17" y1="7" x2="22" y2="7" />
              </svg>
              <span className="text-[8px] text-neutral-400 mt-2 font-mono line-clamp-2 leading-tight">
                {entry.title}
              </span>
              <span className="text-[7px] text-neutral-600 mt-0.5 font-mono">
                {entry.year}
              </span>
            </div>
          )}

          {/* rating badge on front */}
          {typeof entry.rating === "number" && entry.rating > 0 ? (
            <div
              style={{
                position: "absolute",
                bottom: 8,
                right: 3,
                fontSize: 8,
                padding: "1px 3px",
                borderRadius: 3,
                background: "rgba(0,0,0,0.88)",
                border: `1px solid ${statusColor}`,
                color: statusColor,
                zIndex: 2,
              }}
            >
              ★ {entry.rating}
            </div>
          ) : entry.tmdbRating ? (
            <div
              style={{
                position: "absolute",
                bottom: 8,
                right: 3,
                fontSize: 7.5,
                padding: "1px 3px",
                borderRadius: 3,
                background: "rgba(0,0,0,0.85)",
                border: "1px solid rgba(255,255,255,0.2)",
                color: "#e5e7eb",
                zIndex: 2,
              }}
            >
              {entry.tmdbRating}
            </div>
          ) : null}

          {/* status bar at bottom */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 3,
              background: statusColor,
              zIndex: 2,
            }}
          />

          {/* flip hint icon */}
          {!flipped && (
            <div
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: "rgba(0,0,0,0.55)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 3,
              }}
            >
              <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                <path
                  d="M1 4.5C1 4.5 1.5 2 4 2C6 2 7 3.5 7 3.5M7 3.5L5.5 3M7 3.5L7 2"
                  stroke={statusColor}
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
        </div>

        {/* ── BACK ── */}
        <CardBack entry={entry} sectionType={sectionType} />
      </div>
    </div>
  );
}

// ─── Letterboxd Style Pagination ─────────────────────────────────────────────

function PaginationBar({
  currentPage,
  totalPages,
  onPageChange,
  isDark,
  accent,
  isMobile = false,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isDark: boolean;
  accent: string;
  isMobile?: boolean;
}) {
  if (totalPages <= 1) return null;

  // Build page numbers array with ellipsis
  const pages: (number | string)[] = [];

  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else if (isMobile) {
    // Compact mobile pagination: at most 5 elements (e.g. [1, 2, 3, '...', 10] or [1, '...', 5, '...', 10])
    if (currentPage <= 2) {
      pages.push(1, 2, 3, "...", totalPages);
    } else if (currentPage >= totalPages - 1) {
      pages.push(1, "...", totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1, "...", currentPage, "...", totalPages);
    }
  } else {
    // Desktop: standard window around current page
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - 1 && i <= currentPage + 1)
      ) {
        pages.push(i);
      } else if (
        pages[pages.length - 1] !== "..." &&
        (i === currentPage - 2 || i === currentPage + 2)
      ) {
        pages.push("...");
      }
    }
  }

  const borderCol = isDark ? "#2a2a2a" : "#e5e7eb";
  const bgCol = isDark ? "#111" : "#f9fafb";
  const textMid = isDark ? "#9ca3af" : "#6b7280";

  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 font-mono text-xs select-none">
      {/* Newer / Prev button */}
      <button
        onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`px-2.5 py-1.5 sm:px-3 sm:py-1 rounded-md border text-[11px] sm:text-xs transition-all ${
          currentPage === 1
            ? "opacity-30 cursor-not-allowed"
            : "hover:border-neutral-500 cursor-pointer active:scale-95"
        }`}
        style={{
          background: bgCol,
          borderColor: borderCol,
          color: currentPage === 1 ? textMid : isDark ? "#e5e7eb" : "#374151",
        }}
      >
        ← Newer
      </button>

      {/* Numbered pages */}
      <div className="flex items-center gap-1">
        {pages.map((p, idx) =>
          typeof p === "number" ? (
            <button
              key={`${p}-${idx}`}
              onClick={() => onPageChange(p)}
              className={`min-w-[28px] h-[28px] sm:min-w-[30px] sm:h-[30px] px-1.5 rounded-md border text-center text-[11px] sm:text-xs transition-all ${
                p === currentPage
                  ? "font-semibold"
                  : "cursor-pointer hover:border-neutral-500 active:scale-95"
              }`}
              style={{
                background: p === currentPage ? `${accent}18` : bgCol,
                borderColor: p === currentPage ? accent : borderCol,
                color: p === currentPage ? accent : textMid,
              }}
            >
              {p}
            </button>
          ) : (
            <span
              key={`ellipsis-${idx}`}
              className="px-1 text-neutral-500 select-none text-[10px] sm:text-xs"
              style={{ color: textMid }}
            >
              …
            </span>
          ),
        )}
      </div>

      {/* Older / Next button */}
      <button
        onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`px-2.5 py-1.5 sm:px-3 sm:py-1 rounded-md border text-[11px] sm:text-xs transition-all ${
          currentPage === totalPages
            ? "opacity-30 cursor-not-allowed"
            : "hover:border-neutral-500 cursor-pointer active:scale-95"
        }`}
        style={{
          background: bgCol,
          borderColor: borderCol,
          color:
            currentPage === totalPages
              ? textMid
              : isDark
                ? "#e5e7eb"
                : "#374151",
        }}
      >
        Older →
      </button>
    </div>
  );
}

// ─── Collapsible Cinema Section ──────────────────────────────────────────────

function CinemaSection({
  sectionType,
  entries,
  isDark,
  accent,
  itemsPerPage = 40,
  defaultOpen = true,
  onTap,
  isTouch,
}: {
  sectionType: "WATCHED" | "WATCHLIST";
  entries: MovieItem[];
  isDark: boolean;
  accent: string;
  itemsPerPage?: number;
  defaultOpen?: boolean;
  onTap: (entry: MovieItem, section: "WATCHED" | "WATCHLIST") => void;
  isTouch: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [page, setPage] = useState(1);
  const sectionRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile(640);

  const cfg = SECTION_CONFIG[sectionType];
  const color = cfg.color;
  const label = cfg.label;
  const textMid = isDark ? "#9ca3af" : "#6b7280";
  const borderCol = isDark ? "#1f2937" : "#e5e7eb";

  // 20 items per page on mobile (4 cols x 5 rows); itemsPerPage (40 or 24) on desktop
  const effectiveItemsPerPage = isMobile ? 20 : itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(entries.length / effectiveItemsPerPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * effectiveItemsPerPage;
  const visibleEntries = entries.slice(startIndex, startIndex + effectiveItemsPerPage);

  // Clamp page if out of bounds (e.g. after resize or data change)
  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  function handlePageChange(newPage: number) {
    setPage(newPage);
    if (sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  if (entries.length === 0) return null;

  return (
    <div ref={sectionRef} className="mb-12 scroll-mt-28">
      {/* Section Header Toggle */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-2 w-full text-left mb-4"
        style={{
          background: "none",
          border: "none",
          padding: 0,
          cursor: "pointer",
        }}
      >
        <span
          className="inline-block w-2 h-2 rounded-full flex-shrink-0"
          style={{ background: color }}
        />
        <span
          className="text-[10px] tracking-[0.2em] uppercase font-semibold"
          style={{ color }}
        >
          {label}
        </span>
        <span
          className="text-[10px] px-2 py-0.5 rounded-full font-mono"
          style={{
            background: isDark ? "#1a1a1a" : "#f3f4f6",
            border: `1px solid ${borderCol}`,
            color: textMid,
          }}
        >
          {entries.length}
        </span>
        <span
          className="ml-auto text-xs transition-transform duration-200"
          style={{
            color: textMid,
            transform: open ? "rotate(0deg)" : "rotate(-90deg)",
            display: "inline-block",
          }}
        >
          ▾
        </span>
      </button>

      {/* Grid Container */}
      <div
        style={{
          overflow: open ? "visible" : "hidden",
          maxHeight: open ? "none" : 0,
          opacity: open ? 1 : 0,
          transition: "opacity 0.25s",
        }}
      >
        <div className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap sm:gap-2">
          {visibleEntries.map((entry, idx) => (
            <MovieCard
              key={`${entry.title}-${entry.year}-${startIndex + idx}`}
              entry={entry}
              sectionType={sectionType}
              isDark={isDark}
              onTap={onTap}
              isTouch={isTouch}
            />
          ))}
        </div>

        {/* Clean Mobile & Desktop Pagination Bar with divider line */}
        {totalPages > 1 && (
          <div
            className="mt-6 pt-4"
            style={{ borderTop: `1px solid ${borderCol}` }}
          >
            <PaginationBar
              currentPage={safePage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              isDark={isDark}
              accent={accent}
              isMobile={isMobile}
            />
          </div>
        )}
      </div>

      <div className="mt-8" style={{ borderTop: `1px solid ${borderCol}` }} />
    </div>
  );
}

// ─── Main Cinema Page ────────────────────────────────────────────────────────

export default function CinemaPage({ data }: { data: MovieStatsData }) {
  const [isDark, setIsDark] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [sheetState, setSheetState] = useState<{
    entry: MovieItem | null;
    sectionType: "WATCHED" | "WATCHLIST";
  }>({
    entry: null,
    sectionType: "WATCHED",
  });

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    setIsTouch(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsTouch(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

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

  const accent = isDark ? "#4ade80" : "#16a34a";
  const divider = isDark ? "#1f2937" : "#e5e7eb";
  const textPri = isDark ? "#f0f0f0" : "#111827";
  const textMid = isDark ? "#9ca3af" : "#6b7280";

  const totalTitles = (data.watched?.length || 0) + (data.watchlist?.length || 0);

  const sortedWatched = useMemo(() => {
    return [...(data.watched || [])].sort((a, b) => {
      const aR = typeof a.tmdbRating === "number" && a.tmdbRating > 0 ? a.tmdbRating : null;
      const bR = typeof b.tmdbRating === "number" && b.tmdbRating > 0 ? b.tmdbRating : null;
      if (aR !== null && bR !== null) {
        if (bR !== aR) return bR - aR;
      } else if (aR !== null && bR === null) {
        return -1;
      } else if (aR === null && bR !== null) {
        return 1;
      }
      const yA = parseInt(a.year, 10) || 0;
      const yB = parseInt(b.year, 10) || 0;
      if (yB !== yA) return yB - yA;
      return a.title.localeCompare(b.title);
    });
  }, [data.watched]);

  const genresList = useMemo(() => {
    if (data.byGenre && Object.keys(data.byGenre).length > 0) {
      return Object.entries(data.byGenre)
        .map(([genre, count]) => ({ genre, count }))
        .sort((a, b) => b.count - a.count);
    }
    const counts: Record<string, number> = {};
    (data.watched || []).forEach((m) => {
      (m.genres || []).forEach((g) => {
        counts[g] = (counts[g] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count);
  }, [data.watched, data.byGenre]);

  const handleTap = useCallback(
    (entry: MovieItem, sectionType: "WATCHED" | "WATCHLIST") => {
      setSheetState({ entry, sectionType });
    },
    [],
  );

  const handleClose = useCallback(() => {
    setSheetState((prev) => ({ ...prev, entry: null }));
  }, []);

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300 font-mono">
      <Header />

      <main id="main" className="flex justify-center px-4 pt-36 pb-24 sm:px-10 md:px-16 lg:px-32">
        <div className="w-full max-w-3xl">
          {/* ── Hero ── */}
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
              $ ls ./cinema
            </p>
            <h1
              style={{
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
                fontWeight: 400,
                lineHeight: 1.15,
                color: textPri,
                marginBottom: "0.75rem",
                opacity: 0,
                animation: "fadeup 0.5s ease 0.5s forwards",
              }}
            >
              Cinema
            </h1>
            <div
              style={{
                marginBottom: "1.25rem",
                opacity: 0,
                animation: "fadeup 0.5s ease 0.65s forwards",
              }}
            >
              <p
                style={{
                  fontSize: "14px",
                  fontStyle: "italic",
                  color: isDark ? "#e5e7eb" : "#374151",
                  lineHeight: 1.6,
                }}
              >
                &ldquo;Cinema is a matter of what&rsquo;s in the frame and what&rsquo;s out.&rdquo;
              </p>
              <p
                style={{
                  fontSize: "12px",
                  color: accent,
                  marginTop: "0.35rem",
                  letterSpacing: "0.04em",
                }}
              >
                &mdash; Martin Scorsese
              </p>
            </div>
            <p
              style={{
                fontSize: "14px",
                lineHeight: 1.7,
                maxWidth: "480px",
                color: textMid,
                opacity: 0,
                animation: "fadeup 0.5s ease 0.8s forwards",
              }}
            >
              {data.uniqueFilms} films logged across {data.totalHours} hours of
              watch time. A collection of films watched and queued &mdash; tracked on{" "}
              <a
                href="https://letterboxd.com/NitheshNaik"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: accent }}
                className="hover:opacity-75 transition-opacity"
              >
                Letterboxd
              </a>
              .
            </p>
          </section>

          {/* ── Stats ── */}
          <FadeSection delay={30}>
            <section className="mb-12">
              <p
                className="text-[10px] tracking-[0.25em] mb-5 font-semibold"
                style={{ color: accent }}
              >
                {"// STATS"}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <StatCard
                  value={data.uniqueFilms || data.watched?.length || 0}
                  label="movies watched"
                  barPct={((data.uniqueFilms || data.watched?.length || 0) / 500) * 100}
                  accent={accent}
                  isDark={isDark}
                />
                <StatCard
                  value={(data.totalHours || 0).toLocaleString()}
                  label="hours watched"
                  barPct={((data.totalHours || 0) / 1000) * 100}
                  accent={accent}
                  isDark={isDark}
                />
                <StatCard
                  value={data.watchlist?.length || 0}
                  label="plan to watch"
                  barPct={((data.watchlist?.length || 0) / 100) * 100}
                  accent={accent}
                  isDark={isDark}
                />
              </div>
            </section>
          </FadeSection>

          <div
            style={{ borderTop: `1px solid ${divider}` }}
            className="mb-12"
          />

          {/* ── Genre Overview ── */}
          <FadeSection delay={50}>
            <section className="mb-12">
              <p
                className="text-[10px] tracking-[0.25em] mb-5 font-semibold"
                style={{ color: accent }}
              >
                {"// GENRE OVERVIEW"}
              </p>
              <div className="flex flex-wrap gap-2">
                {genresList.map((g) => (
                  <span
                    key={g.genre}
                    className="px-3 py-1.5 text-xs rounded-full flex items-center gap-2"
                    style={{
                      border: `1px solid ${isDark ? "#2a2a2a" : "#e5e7eb"}`,
                      background: isDark ? "#111" : "#fff",
                      color: isDark ? "#d1d5db" : "#374151",
                    }}
                  >
                    {g.genre}
                    <span style={{ color: accent }} className="text-[10px] font-semibold">
                      {g.count}
                    </span>
                  </span>
                ))}
              </div>
            </section>
          </FadeSection>

          <div
            style={{ borderTop: `1px solid ${divider}` }}
            className="mb-12"
          />

          {/* ── Cover Gallery ── */}
          <FadeSection delay={60}>
            <section className="mb-12">
              <p
                className="text-[10px] tracking-[0.25em] mb-2"
                style={{ color: accent }}
              >
                {"// COVER GALLERY"}
              </p>
              <p className="text-xs mb-8" style={{ color: textMid }}>
                {totalTitles} titles ·{" "}
                <span className="hidden sm:inline">
                  click to flip for details
                </span>
                <span className="sm:hidden">tap for details</span> · click a
                section to collapse
              </p>

              {/* WATCHED Section */}
              <CinemaSection
                sectionType="WATCHED"
                entries={sortedWatched}
                isDark={isDark}
                accent={accent}
                itemsPerPage={40}
                defaultOpen={true}
                onTap={handleTap}
                isTouch={isTouch}
              />

              {/* WATCHLIST Section */}
              <CinemaSection
                sectionType="WATCHLIST"
                entries={data.watchlist || []}
                isDark={isDark}
                accent={accent}
                itemsPerPage={24}
                defaultOpen={false}
                onTap={handleTap}
                isTouch={isTouch}
              />
            </section>
          </FadeSection>
        </div>
      </main>

      {/* mobile bottom sheet */}
      <BottomSheet
        entry={sheetState.entry}
        sectionType={sheetState.sectionType}
        onClose={handleClose}
      />
    </div>
  );
}
