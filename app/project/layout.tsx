import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Things Nithesh Naik has built: multi-agent AI systems, distributed backends, and full-stack apps, with live demos.",
  openGraph: { title: "Projects · Nithesh Naik", url: "/project" },
};

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
