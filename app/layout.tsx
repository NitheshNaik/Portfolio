import type { Metadata, Viewport } from "next";
import "./globals.css";
import ClientBody from "./ClientBody";
import SiteFooter from "./components/SiteFooter";

// Set NEXT_PUBLIC_SITE_URL to your real domain once deployed.
// On Vercel the production URL is picked up automatically.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const description =
  "Nithesh Naik: Software Engineer & AI Architect in Bengaluru. Multi-agent AI systems, distributed backends, and full-stack apps.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Nithesh Naik · Software Engineer & AI Architect",
    template: "%s · Nithesh Naik",
  },
  description,
  icons: "/icons8-oggy-96.svg",
  openGraph: {
    type: "website",
    siteName: "Nithesh Naik",
    title: "Nithesh Naik · Software Engineer & AI Architect",
    description,
    url: "/",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nithesh Naik · Software Engineer & AI Architect",
    description,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    { media: "(prefers-color-scheme: light)", color: "#f9fafb" },
  ],
};

// Runs before first paint:
// - applies the saved / system theme (no light-mode flash)
// - marks the boot sequence as already seen (this session, or reduced motion)
const initScript = `(function(){try{var h=document.documentElement;var s=localStorage.getItem("theme");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;h.classList.toggle("dark",d);h.style.backgroundColor=d?"#0a0a0a":"#f9fafb";if(sessionStorage.getItem("booted")||window.matchMedia("(prefers-reduced-motion: reduce)").matches){h.setAttribute("data-booted","")}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          skip to content
        </a>
        <ClientBody>
          {children}
          <SiteFooter />
        </ClientBody>
      </body>
    </html>
  );
}
