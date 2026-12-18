"use client";

import { useEffect, useState } from "react";
import { PROJECTS } from "../lib/projects";

/* ─────────────────────────────────────────────────────────────
   BootSequence: a <1s terminal "boot" shown once per session.
   - Server-rendered so it covers the first paint (no flash).
   - Hidden instantly via html[data-booted] (set by the head script)
     on later visits in the same session or with reduced motion.
   - Any key / click / tap skips it.
   - CSS fallback fades it out even if JS never runs.
   ───────────────────────────────────────────────────────────── */

const LINES = [
  "booting ~/nithesh …",
  `[ ok ] loading projects (${PROJECTS.length})`,
  "[ ok ] mounting cinema & music",
  "[ ok ] ready. ctrl+k opens the terminal",
];

const STEP_MS = 150;

export default function BootSequence() {
  const [shown, setShown] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (html.hasAttribute("data-booted")) {
      setDone(true);
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    const finish = () => {
      timers.forEach(clearTimeout);
      try {
        sessionStorage.setItem("booted", "1");
      } catch {
        /* ignore */
      }
      setLeaving(true);
      timers.push(
        setTimeout(() => {
          html.setAttribute("data-booted", "");
          setDone(true);
        }, 250),
      );
    };

    LINES.forEach((_, i) =>
      timers.push(setTimeout(() => setShown(i + 1), i * STEP_MS)),
    );
    timers.push(setTimeout(finish, LINES.length * STEP_MS + 200));

    const skip = () => finish();
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("pointerdown", skip, { once: true });
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, []);

  if (done) return null;

  return (
    <div
      className={`boot-overlay font-mono ${leaving ? "boot-leaving" : ""}`}
      role="status"
      aria-label="Loading"
    >
      <style>{`
        .boot-overlay {
          position: fixed; inset: 0; z-index: 90;
          display: flex; align-items: center; justify-content: center;
          background: #f9fafb; color: #16a34a;
          transition: opacity 0.25s ease;
          /* safety net if JS is slow or disabled */
          animation: boot-auto-hide 0.3s ease 2.2s forwards;
        }
        html.dark .boot-overlay { background: #0a0a0a; color: #4ade80; }
        .boot-overlay.boot-leaving { opacity: 0; pointer-events: none; }
        .boot-line-dim { color: #6b7280; }
        @keyframes boot-auto-hide {
          to { opacity: 0; visibility: hidden; pointer-events: none; }
        }
      `}</style>
      <div className="text-[12px] sm:text-[13px] leading-relaxed w-[min(360px,86vw)]">
        {LINES.map((l, i) => (
          <p
            key={l}
            className={i === 0 ? "" : "boot-line-dim"}
            style={{
              // before hydration everything is visible (no-JS fallback)
              visibility: shown === 0 || i < shown ? "visible" : "hidden",
            }}
          >
            {i === 0 ? "$ " : ""}
            {l}
          </p>
        ))}
        <p className="mt-3 text-[10px] boot-line-dim">press any key to skip</p>
      </div>
    </div>
  );
}
