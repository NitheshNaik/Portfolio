// app/components/Musicpage.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Header from "./header";
import { MINT } from "../lib/pops";
import { remoteImageLoader } from "../lib/imageLoaders";

// ─── types ───────────────────────────────────────────────────────────────────

export interface ReplayArtist {
  rank: number;
  name: string;
  minutes?: number | null;
  coverUrl: string | null;
}

export interface ReplayAlbum {
  rank: number;
  title: string;
  artist: string;
  minutes?: number | null;
  explicit?: boolean;
  coverUrl: string | null;
  releaseYear?: string | null;
  genre?: string | null;
  appleMusicUrl?: string | null;
}

export interface ReplaySong {
  rank: number;
  title: string;
  artist: string;
  album?: string | null;
  genre?: string | null;
  coverUrl: string | null;
  releaseYear?: string | null;
  appleMusicUrl?: string | null;
  plays?: number | null;
  explicit?: boolean;
}

export interface ReplayGenre {
  rank: number;
  name: string;
}

export interface MusicStatsData {
  year: number;
  topArtists: ReplayArtist[];
  topAlbums: ReplayAlbum[];
  topSongs: ReplaySong[];
  topGenres: ReplayGenre[];
}

// ─── helpers ─────────────────────────────────────────────────────────────────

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
      className={`transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
    >
      {children}
    </div>
  );
}

function MusicNoteIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

function ExplicitTag({ isDark }: { isDark: boolean }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-[3px] text-[8px] font-semibold leading-none px-1 py-[2px] flex-shrink-0"
      style={{
        background: isDark ? "#262626" : "#e5e7eb",
        color: isDark ? "#9ca3af" : "#4b5563",
        border: `1px solid ${isDark ? "#333" : "#d1d5db"}`,
      }}
      title="Explicit"
    >
      E
    </span>
  );
}

// ─── Section 1: Top Artists Card ─────────────────────────────────────────────

function ArtistCard({
  artist,
  accent,
  isDark,
}: {
  artist: ReplayArtist;
  accent: string;
  isDark: boolean;
}) {
  const borderCol = isDark ? "#222" : "#e5e7eb";
  const cardBg = isDark ? "#0d0d0d" : "#18181b";
  const hasMinutes =
    typeof artist.minutes === "number" && artist.minutes > 0;

  return (
    <div
      className="group relative aspect-[3/4] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
      style={{
        background: cardBg,
        border: `1px solid ${borderCol}`,
      }}
    >
      {artist.coverUrl ? (
        <Image
          loader={remoteImageLoader}
          src={artist.coverUrl}
          alt={artist.name}
          fill
          sizes="(max-width: 640px) 50vw, 180px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, rgba(74,222,128,0.12), #0b0b0b 70%)",
          }}
        >
          <span
            className="text-3xl font-semibold tracking-tight"
            style={{ color: accent }}
          >
            {artist.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </span>
        </div>
      )}

      {/* Top/bottom gradient scrim for text legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0.22) 55%, rgba(10,10,10,0.95) 100%)",
        }}
      />

      {/* Rank number top-left */}
      <span
        className="absolute top-2.5 left-3 font-sans text-2xl sm:text-3xl font-bold leading-none select-none"
        style={{
          color: artist.rank === 1 ? accent : "#f9fafb",
          textShadow: "0 2px 10px rgba(0,0,0,0.7)",
        }}
      >
        {artist.rank}
      </span>

      {/* Bottom text */}
      <div className="absolute bottom-0 left-0 right-0 p-3 text-center">
        <p
          className="font-sans text-[13px] font-semibold text-neutral-100 truncate"
          title={artist.name}
        >
          {artist.name}
        </p>
        {hasMinutes && (
          <p className="text-[11px] mt-0.5 font-mono" style={{ color: accent }}>
            {artist.minutes!.toLocaleString()} minutes
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Section 2: Top Albums Card ──────────────────────────────────────────────

function AlbumCard({
  album,
  accent,
  isDark,
}: {
  album: ReplayAlbum;
  accent: string;
  isDark: boolean;
}) {
  const cardBg = isDark ? "#111" : MINT.bg;
  const borderCol = isDark ? "#222" : MINT.border;
  const textPri = isDark ? "#f0f0f0" : "#111827";
  const textMid = isDark ? "#9ca3af" : "#4b5563";
  const hasMinutes = typeof album.minutes === "number" && album.minutes > 0;

  const content = (
    <div
      className="group rounded-xl p-2 transition-all duration-200 hover:-translate-y-0.5 h-full flex flex-col"
      style={{
        background: cardBg,
        border: `1px solid ${borderCol}`,
      }}
    >
      <div
        className="relative w-full aspect-square rounded-lg overflow-hidden mb-2.5"
        style={{
          background: isDark ? "#181818" : "#f3f4f6",
          border: `1px solid ${isDark ? "#262626" : "#e5e7eb"}`,
        }}
      >
        {album.coverUrl ? (
          <Image
            loader={remoteImageLoader}
            src={album.coverUrl}
            alt={album.title}
            fill
            sizes="(max-width: 640px) 50vw, 150px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-500">
            <MusicNoteIcon size={24} />
          </div>
        )}
      </div>

      <div className="px-0.5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-1.5 mb-0.5">
          <span
            className="font-sans text-sm font-bold leading-none"
            style={{ color: isDark ? (album.rank === 1 ? accent : textPri) : MINT.text }}
          >
            {album.rank}
          </span>
          {album.explicit && <ExplicitTag isDark={isDark} />}
        </div>

        <p
          className="font-sans text-[12px] font-medium leading-snug truncate mt-0.5"
          style={{ color: textPri }}
          title={album.title}
        >
          {album.title}
        </p>
        <p
          className="text-[11px] truncate mt-0.5"
          style={{ color: textMid }}
          title={album.artist}
        >
          {album.artist}
        </p>
        {hasMinutes ? (
          <p
            className="text-[10px] mt-auto pt-1.5 font-mono"
            style={{ color: isDark ? accent : MINT.text }}
          >
            {album.minutes} minutes
          </p>
        ) : album.releaseYear ? (
          <p
            className="text-[10px] mt-auto pt-1.5 font-mono opacity-75"
            style={{ color: textMid }}
          >
            {album.releaseYear}
          </p>
        ) : null}
      </div>
    </div>
  );

  if (album.appleMusicUrl) {
    return (
      <a
        href={album.appleMusicUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block h-full focus:outline-none"
      >
        {content}
      </a>
    );
  }

  return content;
}

// ─── Section 3: Song Row ─────────────────────────────────────────────────────

function SongRow({
  song,
  accent,
  isDark,
  showBorder,
}: {
  song: ReplaySong;
  accent: string;
  isDark: boolean;
  showBorder: boolean;
}) {
  const textPri = isDark ? "#f0f0f0" : "#111827";
  const textMid = isDark ? "#9ca3af" : "#4b5563";
  const divider = isDark ? "#1f2937" : "#e5e7eb";
  const hasPlays = typeof song.plays === "number" && song.plays > 0;

  const rowInner = (
    <div
      className="group flex items-center gap-2.5 py-2.5 px-1.5 rounded-md transition-colors"
      style={{
        borderBottom: showBorder ? `1px solid ${divider}` : "none",
      }}
    >
      {/* Square cover thumbnail */}
      <div
        className="relative w-10 h-10 rounded-md overflow-hidden flex-shrink-0"
        style={{
          background: isDark ? "#161616" : "#f3f4f6",
          border: `1px solid ${isDark ? "#262626" : "#e5e7eb"}`,
        }}
      >
        {song.coverUrl ? (
          <Image
            loader={remoteImageLoader}
            src={song.coverUrl}
            alt={song.title}
            fill
            sizes="40px"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-500">
            <MusicNoteIcon size={15} />
          </div>
        )}
      </div>

      {/* Rank */}
      <span
        className="w-5 text-center font-sans text-xs font-semibold flex-shrink-0 tabular-nums"
        style={{ color: isDark
            ? song.rank <= 3
              ? accent
              : textMid
            : MINT.text,
        }}
      >
        {song.rank}
      </span>

      {/* Title + artist / optional plays */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p
            className="font-sans text-[12px] font-medium truncate group-hover:underline"
            style={{ color: textPri }}
            title={song.title}
          >
            {song.title}
          </p>
          {song.explicit && <ExplicitTag isDark={isDark} />}
        </div>
        <p
          className="text-[11px] truncate mt-0.5"
          style={{ color: textMid }}
          title={`${song.artist}${hasPlays ? ` · ${song.plays} Plays` : ""}`}
        >
          <span>{song.artist}</span>
          {hasPlays && (
            <span style={{ color: accent }}>
              {" "}
              · {song.plays} {song.plays === 1 ? "Play" : "Plays"}
            </span>
          )}
        </p>
      </div>
    </div>
  );

  if (song.appleMusicUrl) {
    return (
      <a
        href={song.appleMusicUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`block rounded-md transition-colors ${isDark ? "hover:bg-white/[0.03]" : "hover:bg-green-100/60"}`}
      >
        {rowInner}
      </a>
    );
  }

  return rowInner;
}

// ─── Main Music Page ─────────────────────────────────────────────────────────

export default function MusicPage({ data }: { data: MusicStatsData }) {
  const [isDark, setIsDark] = useState(false);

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

  const accent = isDark ? "#4ade80" : "#15803d";
  const divider = isDark ? "#1f2937" : "#e5e7eb";
  const textPri = isDark ? "#f0f0f0" : "#111827";
  const textMid = isDark ? "#9ca3af" : "#4b5563";

  // two columns, read top to bottom
  const half = Math.ceil(data.topSongs.length / 2);
  const songColumns = [
    data.topSongs.slice(0, half),
    data.topSongs.slice(half),
  ].filter((col) => col.length > 0);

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
              $ ls ./music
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
              Music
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
                &ldquo;Without music, life would be a mistake.&rdquo;
              </p>
              <p
                style={{
                  fontSize: "12px",
                  color: accent,
                  marginTop: "0.35rem",
                  letterSpacing: "0.04em",
                }}
              >
                &mdash; Friedrich Nietzsche
              </p>
            </div>
            <p
              style={{
                fontSize: "14px",
                lineHeight: 1.7,
                maxWidth: "500px",
                color: textMid,
                opacity: 0,
                animation: "fadeup 0.5s ease 0.8s forwards",
              }}
            >
              What I&apos;ve had on repeat in {data.year}: my most played artists,
              albums, songs, and genres, from my Apple Music Replay.
            </p>
          </section>

          {/* ── 1. Top Artists of 2026 ── */}
          {data.topArtists.length > 0 && (
            <>
              <FadeSection delay={30}>
                <section className="mb-12">
                  <p
                    className="text-[10px] tracking-[0.25em] font-semibold mb-5"
                    style={{ color: accent }}
                  >
                    {`// MY TOP ARTISTS OF ${data.year}`}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {data.topArtists.map((artist) => (
                      <ArtistCard
                        key={`${artist.rank}-${artist.name}`}
                        artist={artist}
                        accent={accent}
                        isDark={isDark}
                      />
                    ))}
                  </div>
                </section>
              </FadeSection>

              <div
                style={{ borderTop: `1px solid ${divider}` }}
                className="mb-12"
              />
            </>
          )}

          {/* ── 2. Top Albums of 2026 ── */}
          {data.topAlbums.length > 0 && (
            <>
              <FadeSection delay={45}>
                <section className="mb-12">
                  <p
                    className="text-[10px] tracking-[0.25em] font-semibold mb-5"
                    style={{ color: accent }}
                  >
                    {`// MY TOP ALBUMS OF ${data.year}`}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {data.topAlbums.map((album) => (
                      <AlbumCard
                        key={`${album.rank}-${album.title}-${album.artist}`}
                        album={album}
                        accent={accent}
                        isDark={isDark}
                      />
                    ))}
                  </div>
                </section>
              </FadeSection>

              <div
                style={{ borderTop: `1px solid ${divider}` }}
                className="mb-12"
              />
            </>
          )}

          {/* ── 3. Top Songs of 2026 ── */}
          {data.topSongs.length > 0 && (
            <>
              <FadeSection delay={55}>
                <section className="mb-12">
                  <p
                    className="text-[10px] tracking-[0.25em] font-semibold mb-5"
                    style={{ color: accent }}
                  >
                    {`// MY TOP SONGS OF ${data.year}`}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-1">
                    {songColumns.map((col, colIdx) => (
                      <div key={colIdx} className="min-w-0">
                        {col.map((song, rowIdx) => (
                          <SongRow
                            key={`${song.rank}-${song.title}-${song.artist}`}
                            song={song}
                            accent={accent}
                            isDark={isDark}
                            showBorder={rowIdx < col.length - 1}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </section>
              </FadeSection>

              <div
                style={{ borderTop: `1px solid ${divider}` }}
                className="mb-12"
              />
            </>
          )}

          {/* ── 4. Top Genres of 2026 ── */}
          {data.topGenres.length > 0 && (
            <FadeSection delay={65}>
              <section className="mb-12">
                <p
                  className="text-[10px] tracking-[0.25em] font-semibold mb-5"
                  style={{ color: accent }}
                >
                  {`// MY TOP GENRES OF ${data.year}`}
                </p>

                <div
                  className="relative rounded-2xl overflow-hidden p-6 sm:p-8"
                  style={{
                    border: `1px solid ${isDark ? "#232a25" : "#d1d5db"}`,
                    background: isDark
                      ? "radial-gradient(circle at 12% 30%, rgba(217, 119, 6, 0.24) 0%, rgba(16, 185, 129, 0.16) 42%, rgba(17, 17, 17, 0.96) 80%)"
                      : "radial-gradient(circle at 12% 30%, #bbf7d0 0%, #dcfce7 45%, #f0fdf4 85%)",
                  }}
                >
                  <div
                    className="absolute -right-12 -top-12 w-56 h-56 rounded-full pointer-events-none blur-3xl opacity-35"
                    style={{
                      background:
                        isDark
                          ? "radial-gradient(circle, rgba(74,222,128,0.45), rgba(245,158,11,0.2), transparent 70%)"
                          : "radial-gradient(circle, rgba(74,222,128,0.45), transparent 70%)",
                    }}
                  />

                  <div className="relative z-10 flex flex-col gap-2 sm:gap-2.5">
                    {data.topGenres.map((genre, idx) => {
                      const opacity = Math.max(isDark ? 0.45 : 0.7, 1 - idx * 0.1);
                      return (
                        <div
                          key={genre.name}
                          className="flex items-baseline gap-3.5 min-w-0"
                        >
                          <span
                            className="font-mono text-xs w-4 flex-shrink-0"
                            style={{
                              color: isDark ? accent : MINT.text,
                              opacity: isDark && idx > 0 ? 0.75 : 1,
                            }}
                          >
                            {String(genre.rank).padStart(2, "0")}
                          </span>
                          <span
                            className="font-sans text-2xl sm:text-3xl font-bold tracking-tight leading-tight truncate"
                            style={{
                              color: textPri,
                              opacity,
                            }}
                          >
                            {genre.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            </FadeSection>
          )}
        </div>
      </main>
    </div>
  );
}
