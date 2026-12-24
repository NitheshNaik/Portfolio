const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

/** Sun that morphs into a crescent moon. Animated by .theme-icon in globals.css. */
export default function ThemeIcon({ moon }: { moon: boolean }) {
  return (
    <svg
      className={`theme-icon ${moon ? "is-moon" : ""}`}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <mask id="theme-icon-bite" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" />
        <circle className="theme-icon-bite" cx="17" cy="8" r="7.5" fill="#000" />
      </mask>
      <g mask="url(#theme-icon-bite)">
        <circle className="theme-icon-core" cx="12" cy="12" r="4.75" fill="currentColor" />
      </g>
      <g className="theme-icon-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {RAYS.map((deg) => (
          <path key={deg} d="M12 1.75v2" transform={`rotate(${deg} 12 12)`} />
        ))}
      </g>
    </svg>
  );
}
