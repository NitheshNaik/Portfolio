import { setTheme } from "./useIsDark";

const SPREAD_MS = 550;

let audio: AudioContext | null = null;
let latest = 0;

/** Soft synthesized "tick": pitch rises for light, falls for dark. */
function playToggleSound(dark: boolean) {
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const t = audio.currentTime + 0.01;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(dark ? 620 : 440, t);
    osc.frequency.exponentialRampToValueAtTime(dark ? 330 : 780, t + 0.09);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.05, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.18);
  } catch {
    /* audio unavailable: the toggle still works */
  }
}

/**
 * Flips the theme with a click sound, and spreads the new theme out in a circle
 * from `origin`. Falls back to a plain switch when view transitions aren't
 * supported or the visitor prefers reduced motion.
 */
export function toggleThemeFrom(origin: HTMLElement) {
  const html = document.documentElement;
  const dark = !html.classList.contains("dark");
  playToggleSound(dark);

  if (
    typeof document.startViewTransition !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    setTheme(dark);
    return;
  }

  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  const id = ++latest;
  // Turns off the global colour fades (globals.css) so the circle's edge is crisp.
  html.setAttribute("data-theme-switching", "");

  const transition = document.startViewTransition(async () => {
    setTheme(dark);
    // Components pick the theme up through MutationObservers; let React re-render
    // before the new snapshot. (requestAnimationFrame is paused in here.)
    await new Promise((resolve) => setTimeout(resolve, 40));
  });

  transition.ready
    .then(() => {
      html.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: SPREAD_MS,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          fill: "both",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      /* skipped by a newer toggle or a hidden tab: theme is already applied */
    });

  transition.finished
    .catch(() => {})
    .finally(() => {
      if (id === latest) html.removeAttribute("data-theme-switching");
    });
}
