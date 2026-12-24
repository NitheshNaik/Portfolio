"use client";

import { useEffect, useState } from "react";

/** Tracks the `dark` class on <html> (set by the theme script / Header toggle). */
export function useIsDark() {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    const html = document.documentElement;
    const update = () => setIsDark(html.classList.contains("dark"));
    update();
    const obs = new MutationObserver(update);
    obs.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return isDark;
}

/** Applies a theme the same way the Header toggle does. */
export function setTheme(dark: boolean) {
  const html = document.documentElement;
  html.classList.toggle("dark", dark);
  html.style.backgroundColor = dark ? "#0a0a0a" : "#f9fafb";
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    /* storage unavailable */
  }
}
