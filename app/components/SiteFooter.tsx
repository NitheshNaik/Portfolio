"use client";

import { usePathname } from "next/navigation";
import DuckFooter from "./DuckFooter";

// Hidden on these routes and everything under them. Edit freely.
const HIDDEN_ON = ["/resume"];

export default function SiteFooter() {
  const pathname = usePathname() ?? "";
  const hidden = HIDDEN_ON.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  if (hidden) return null;

  return (
    <footer className="relative mt-auto" style={{ zIndex: 1 }}>
      <DuckFooter showTagline={false} />
    </footer>
  );
}