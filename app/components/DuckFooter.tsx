"use client";

import { useEffect, useRef, useState } from "react";

/* ─────────────────────────────────────────────────────────────
   DuckFooter
   Pixel duck drifting through a dot-field. Follows the cursor,
   or swims to wherever you tap.
   Themed by isDark + accent.
   ───────────────────────────────────────────────────────────── */

type Props = {
  isDark?: boolean; // omit to auto-detect from <html class="dark">
  accent?: string; // hex; omit to use the site's green for the current theme
  showTagline?: boolean; // "Recently moved to Delhi…" text under the canvas
};

type Star = { x: number; y: number; t: 0 | 1 | 2; p: number };
type Pt = { x: number; y: number };

const DUCK = [
  "......yyy...",
  ".....yyyyy..",
  ".....yeyyooo",
  ".....yyyyoo.",
  "......yyy...",
  "yy...yyyyy..",
  "yyyyyyyyyyy.",
  ".yywwwyyyyy.",
  "..yywwwyyy..",
  "...yyyyyy...",
  "....o..o....",
];
const FEET_B = ".....o.o....";
const DEPTH = [8, 16, 28];
const PX = 4;
const MAX_SPEED = 45; // px per second
const EASE = 0.6; // share of the remaining distance per second; lower = lazier

function hexToRgb(hex: string): string {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const n = parseInt(full, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

export default function DuckFooter({
  isDark: isDarkProp,
  accent: accentProp,
  showTagline = true,
}: Props) {
  const [autoDark, setAutoDark] = useState(false);
  useEffect(() => {
    const html = document.documentElement;
    const update = () => setAutoDark(html.classList.contains("dark"));
    update();
    const obs = new MutationObserver(update);
    obs.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  const isDark = isDarkProp ?? autoDark;
  const accent = accentProp ?? (isDark ? "#4ade80" : "#16a34a");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef({ isDark, accent });
  const redrawRef = useRef<(() => void) | null>(null);

  themeRef.current = { isDark, accent };

  // repaint static frame when the theme flips (reduced-motion users)
  useEffect(() => {
    redrawRef.current?.();
  }, [isDark, accent]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;

    const s = {
      stars: [] as Star[],
      moon: [] as [number, number][],
      dia: [] as [number, number][],
      trail: [] as Pt[],
      par: 0,
      dx: 0,
      dy: 0,
      face: 1,
      last: 0,
      pt: { x: 0, y: 0, t: -99999 },
    };

    const build = () => {
      const cy = h * 0.5;
      const moonOn = w > 420;
      s.stars = [];
      s.moon = [];
      s.dia = [];
      for (let gx = 14; gx < w - 14; gx += 34) {
        for (let gy = 14; gy < h - 14; gy += 34) {
          if (Math.random() < 0.28) continue;
          const sx = gx + Math.random() * 26;
          const sy = gy + Math.random() * 26;
          if (moonOn && Math.hypot(sx - 70, sy - cy) < 54) continue;
          if (Math.hypot(sx - w / 2, sy - h / 2) < 30) continue;
          const r = Math.random();
          s.stars.push({
            x: sx,
            y: sy,
            t: r < 0.68 ? 0 : r < 0.94 ? 1 : 2,
            p: Math.random() * 6.28,
          });
        }
      }
      if (moonOn) {
        for (let mx = 30; mx < 112; mx += 6) {
          for (let my = cy - 46; my < cy + 46; my += 6) {
            if (
              Math.hypot(mx - 70, my - cy) < 40 &&
              Math.hypot(mx - 88, my - cy) > 36
            )
              s.moon.push([mx, my]);
          }
        }
      }
      for (let i = -3; i <= 3; i++) {
        for (let j = -3; j <= 3; j++) {
          if (Math.abs(i) + Math.abs(j) <= 3)
            s.dia.push([w - 76 + i * 6, h * 0.68 + j * 6]);
        }
      }
      s.dx = Math.min(Math.max(s.dx || w / 2, 54), w - 54);
      s.dy = s.dy || h * 0.45;
    };

    const draw = (t: number) => {
      const { isDark: dark, accent: acHex } = themeRef.current;
      const acc = hexToRgb(acHex);
      const st = dark ? "156,163,175" : "107,114,128";
      const sb = dark ? "209,213,219" : "75,85,99";
      const k = dark ? 1 : 1.5;
      const c: Record<string, string> = dark
        ? { y: "#facc15", w: "#ca8a04", o: "#f97316", e: "#0a0a0a" }
        : { y: "#fbbf24", w: "#d97706", o: "#ea580c", e: "#111827" };

      ctx.clearRect(0, 0, w, h);

      const near = t - s.pt.t < 2000;
      s.par += ((near ? (s.pt.x - w / 2) / w : 0) - s.par) * 0.02;

      s.stars.forEach((star) => {
        const tw = 0.5 + 0.5 * Math.sin(t * 0.002 + star.p);
        const ox = star.x - s.par * DEPTH[star.t];
        if (star.t === 0) {
          ctx.fillStyle = `rgba(${st},${Math.min(1, (0.12 + 0.25 * tw) * k)})`;
          ctx.fillRect(ox, star.y, 1, 1);
        } else if (star.t === 1) {
          ctx.fillStyle = `rgba(${st},${Math.min(1, (0.2 + 0.4 * tw) * k)})`;
          ctx.fillRect(ox, star.y, 1.6, 1.6);
        } else {
          ctx.fillStyle = `rgba(${sb},${0.5 + 0.5 * tw})`;
          ctx.fillRect(ox, star.y, 2, 2);
          if (tw > 0.6) {
            ctx.fillStyle = `rgba(${acc},${0.6 * tw})`;
            ctx.fillRect(ox - 3, star.y + 0.5, 3, 1);
            ctx.fillRect(ox + 2, star.y + 0.5, 3, 1);
            ctx.fillRect(ox + 0.5, star.y - 3, 1, 3);
            ctx.fillRect(ox + 0.5, star.y + 2, 1, 3);
          }
        }
      });

      ctx.fillStyle = `rgba(${acc},0.3)`;
      s.moon.forEach((m) => {
        ctx.beginPath();
        ctx.arc(m[0] - s.par * 4, m[1], 1.4, 0, 6.2832);
        ctx.fill();
      });
      s.dia.forEach((m, n) => {
        ctx.fillStyle = `rgba(${acc},${0.12 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.0012 + n * 0.4))})`;
        ctx.beginPath();
        ctx.arc(m[0] - s.par * 4, m[1], 1.2, 0, 6.2832);
        ctx.fill();
      });

      let tx = near ? s.pt.x : w / 2 + Math.cos(t * 0.00025) * w * 0.3;
      let ty = near ? s.pt.y : h * 0.42 + Math.sin(t * 0.0004) * h * 0.16;
      tx = Math.max(54, Math.min(w - 54, tx));
      ty = Math.max(50, Math.min(h - 72, ty));
      const vx = tx - s.dx;
      const vy = ty - s.dy;
      const dist = Math.hypot(vx, vy);
      const moving = dist > 5;
      // keep the target alive until the duck gets there
      if (near && moving) s.pt.t = t;
      // time-based, so it swims at the same pace on 60Hz and 120Hz screens
      const dt = Math.min(Math.max(t - s.last, 0), 50) / 1000;
      s.last = t;
      if (dist > 0) {
        const step = Math.min(dist * EASE, MAX_SPEED) * dt;
        s.dx += (vx / dist) * step;
        s.dy += (vy / dist) * step;
      }
      if (Math.abs(vx) > 4) s.face = vx > 0 ? 1 : -1;

      const last = s.trail[s.trail.length - 1];
      if (!last || Math.hypot(s.dx - last.x, s.dy - last.y) > 10) {
        s.trail.push({ x: s.dx, y: s.dy });
        if (s.trail.length > 8) s.trail.shift();
      }
      s.trail.forEach((p, n) => {
        const q = n / 8;
        const sz = 2 + q * 2;
        ctx.fillStyle = `rgba(${acc},${q * 0.35})`;
        ctx.fillRect(p.x - sz / 2, p.y + 14, sz, sz);
      });

      const floor = h - 36;
      const sh = Math.max(0.05, 0.35 * (s.dy / (h - 72)));
      ctx.fillStyle = `rgba(${acc},${sh})`;
      [-12, -4, 4, 12].forEach((d) => ctx.fillRect(s.dx + d - 1.5, floor, 3, 2));

      const bob = moving
        ? -Math.abs(Math.sin(t * 0.005)) * 3
        : Math.sin(t * 0.003) * 1.5;
      const ox = s.dx - 24;
      const oy = s.dy - 22 + bob;
      const flip = s.face < 0;
      for (let r = 0; r < DUCK.length; r++) {
        const row =
          r === 10 && moving && Math.floor(t / 200) % 2 ? FEET_B : DUCK[r];
        for (let q = 0; q < 12; q++) {
          const ch = row[q];
          if (ch === ".") continue;
          ctx.fillStyle = c[ch];
          ctx.fillRect(ox + (flip ? 11 - q : q) * PX, oy + r * PX, PX, PX);
        }
      }
      if (t % 4200 < 160) {
        const ex = ox + (flip ? 5 : 6) * PX;
        ctx.fillStyle = c.y;
        ctx.fillRect(ex, oy + 2 * PX, PX, PX);
        ctx.fillStyle = c.e;
        ctx.fillRect(ex, oy + 2 * PX + 2, PX, 2);
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!raf && !reduce) raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      w = r.width;
      h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      if (reduce) draw(0);
    };

    const onMove = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      s.pt = {
        x: e.clientX - b.left,
        y: e.clientY - b.top,
        t: performance.now(),
      };
    };
    const release = () => {
      s.pt.t = -99999;
    };
    // Touch pointers "leave" as soon as the finger lifts; only a mouse really left.
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") release();
    };

    resize();
    redrawRef.current = () => {
      if (reduce) draw(0);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(cv);

    cv.addEventListener("pointerdown", onMove);
    cv.addEventListener("pointermove", onMove);
    // the browser took the touch over to scroll the page: not a tap
    cv.addEventListener("pointercancel", release);
    cv.addEventListener("pointerleave", onLeave);
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointerdown", onMove);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointercancel", release);
      cv.removeEventListener("pointerleave", onLeave);
      redrawRef.current = null;
    };
  }, []);

  const textMid = isDark ? "#9ca3af" : "#6b7280";

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="A pixel duck that follows your cursor or taps."
        className="block w-full cursor-default"
        style={{ height: 250 }}
      />

      {showTagline && (
        <>
          <p className="text-sm mt-1 text-center" style={{ color: "#9ca3af" }}>
            Based in Bengaluru —
          </p>
          <p
            className="text-sm mt-1 mb-8 text-center"
            style={{ color: textMid }}
          >
            feel free to reach out for coffee or collaboration.
          </p>
        </>
      )}
    </div>
  );
}