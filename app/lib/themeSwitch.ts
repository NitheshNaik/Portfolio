import { createSplash } from "./splash";
import { setTheme } from "./useIsDark";

const SPLASH_MS = 1100;
/** How far the new theme trails behind the front of the goo (share of the splash). */
const LAG = 0.14;

let running = 0;

/**
 * Flips the theme with a splash: black goo bursts out of `origin` and the new
 * theme opens up behind it. Falls back to a plain switch when view transitions
 * aren't supported or the visitor prefers reduced motion.
 */
export function toggleThemeFrom(origin: HTMLElement) {
  const html = document.documentElement;
  const dark = !html.classList.contains("dark");

  if (
    typeof document.startViewTransition !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    setTheme(dark);
    return;
  }

  const box = origin.getBoundingClientRect();
  const w = window.innerWidth;
  const h = window.innerHeight;
  const splash = createSplash(
    box.left + box.width / 2,
    box.top + box.height / 2,
    w,
    h,
  );

  // The goo is its own view-transition layer, above both page snapshots.
  const canvas = document.createElement("canvas");
  const scale = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  canvas.className = "theme-splash";
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  ctx?.scale(scale, scale);

  const id = ++running;
  let raf = 0;
  // Turns off the global colour fades (globals.css) so the edge stays crisp.
  html.setAttribute("data-theme-switching", "");

  const transition = document.startViewTransition(async () => {
    setTheme(dark);
    document.body.append(canvas);
    // Components pick the theme up through MutationObservers; let React re-render
    // before the new snapshot. (requestAnimationFrame is paused in here.)
    await new Promise((resolve) => setTimeout(resolve, 40));
  });

  transition.ready
    .then(() => {
      const clip = (hole: number) => {
        const clipPath =
          hole > 0 ? `path("${splash.outline(hole)}")` : 'path("M0 0Z")';
        return [{ clipPath }, { clipPath }];
      };
      // Paused, so it holds the transition open while each frame sets the shape.
      const reveal = html.animate(clip(0), {
        duration: SPLASH_MS,
        fill: "both",
        pseudoElement: "::view-transition-new(root)",
      });
      reveal.pause();

      let start = 0;
      const frame = (now: number) => {
        start ||= now;
        const p = ((now - start) / SPLASH_MS) * (1 + LAG);
        if (p >= 1 + LAG) {
          reveal.cancel();
          transition.skipTransition();
          return;
        }
        (reveal.effect as KeyframeEffect).setKeyframes(clip(p - LAG));
        if (ctx) splash.draw(ctx, p, p - LAG);
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    })
    .catch(() => {
      /* skipped, e.g. by a hidden tab: the theme is already applied */
    });

  transition.finished
    .catch(() => {})
    .finally(() => {
      cancelAnimationFrame(raf);
      canvas.remove();
      if (id === running) html.removeAttribute("data-theme-switching");
    });
}
