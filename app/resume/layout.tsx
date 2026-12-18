import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Resume",
  description: "Resume of Nithesh Naik, Software Engineer & AI Architect.",
  openGraph: { title: "Resume · Nithesh Naik", url: "/resume" },
};

export default function ResumeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
