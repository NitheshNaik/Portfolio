"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { OPEN_PALETTE_EVENT } from "./CommandPalette";
import ThemeIcon from "./ThemeIcon";
import { toggleThemeFrom } from "../lib/themeSwitch";

export default function Header() {
  const pathname = usePathname();
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    // Theme is applied before paint by the script in layout.tsx;
    // here we just mirror it (and stay in sync if the terminal changes it).
    const html = document.documentElement;
    const sync = () => setIsDark(html.classList.contains("dark"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  const openPalette = () => {
    setMenuOpen(false);
    window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));
  };

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Close menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const navItems = [
    { href: "/resume", label: "resume" },
    { href: "/project", label: "projects" },
    { href: "/cinema", label: "cinema" },
    { href: "/music", label: "music" },
  ];

  const navColor = isDark ? "#9ca3af" : "#374151";
  const activeColor = isDark ? "#4ade80" : "#16a34a";
  const toggleColor = isDark ? "#6b7280" : "#4b5563";
  const borderColor = isDark ? "#1f2937" : "#e5e7eb";
  const bgColor = isDark ? "rgba(10,10,10,0.92)" : "rgba(249,250,251,0.95)";

  const pillStyle = {
    border: `1px solid ${borderColor}`,
    background: bgColor,
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 w-full pt-5 pb-2 font-mono text-sm">
      <div className="max-w-3xl mx-auto px-6" ref={menuRef}>
        {/* ── Main pill ── */}
        <div
          className="flex items-center justify-between rounded-full px-5 py-2"
          style={pillStyle}
        >
          {/* Home */}
          <Link
            href="/"
            className="tracking-widest transition-opacity hover:opacity-70"
            style={{ color: activeColor }}
          >
            ~/nithesh
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Main" className="hidden sm:flex items-center gap-6">
            {navItems.map(({ href, label }) => {
              const isActive =
                pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className="relative transition-colors duration-150 hover:opacity-75"
                  style={{ color: isActive ? activeColor : navColor }}
                  aria-current={isActive ? "page" : undefined}
                >
                  {label}
                  {isActive && (
                    <span
                      className="absolute -bottom-1 left-0 h-[2px] w-full"
                      style={{ background: activeColor }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right side: theme toggle + hamburger */}
          <div className="flex items-center gap-4">
            {mounted && (
              <button
                type="button"
                onClick={openPalette}
                className="hidden sm:inline-flex items-center text-[10px] px-1.5 py-0.5 rounded transition-opacity hover:opacity-75"
                style={{ color: toggleColor, border: `1px solid ${borderColor}` }}
                aria-label="Open command terminal"
                title="Open terminal"
              >
                {isMac ? "⌘K" : "ctrl K"}
              </button>
            )}
            {mounted && (
              <button
                type="button"
                onClick={(e) => toggleThemeFrom(e.currentTarget)}
                className="inline-flex items-center justify-center w-8 h-8 -m-1.5 rounded-full hover:opacity-75"
                style={{ color: toggleColor }}
                aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
                title={`Switch to ${isDark ? "light" : "dark"} theme`}
              >
                <ThemeIcon moon={isDark} />
              </button>
            )}

            {/* Hamburger — mobile only */}
            <button
              className="sm:hidden flex flex-col justify-center gap-[5px] w-5 h-5 transition-opacity hover:opacity-70"
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? (
                // ✕ close icon
                <span
                  className="text-base leading-none"
                  style={{ color: navColor }}
                >
                  ✕
                </span>
              ) : (
                // ☰ three lines
                <>
                  <span
                    className="block h-[1.5px] w-full rounded-full"
                    style={{ background: navColor }}
                  />
                  <span
                    className="block h-[1.5px] w-full rounded-full"
                    style={{ background: navColor }}
                  />
                  <span
                    className="block h-[1.5px] w-full rounded-full"
                    style={{ background: navColor }}
                  />
                </>
              )}
            </button>
          </div>
        </div>

        {/* ── Mobile dropdown ── */}
        {menuOpen && (
          <nav
            id="mobile-menu"
            aria-label="Mobile"
            className="sm:hidden mt-2 rounded-2xl px-5 py-4 flex flex-col gap-4"
            style={pillStyle}
          >
            {navItems.map(({ href, label }) => {
              const isActive =
                pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className="transition-colors duration-150 hover:opacity-75"
                  style={{ color: isActive ? activeColor : navColor }}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                >
                  {isActive && (
                    <span className="mr-1" style={{ color: activeColor }}>
                      ›
                    </span>
                  )}
                  {label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={openPalette}
              className="text-left transition-colors duration-150 hover:opacity-75"
              style={{ color: navColor }}
            >
              terminal <span style={{ color: activeColor }}>&gt;_</span>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
