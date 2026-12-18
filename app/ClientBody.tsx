"use client";

import { Geist, Geist_Mono } from "next/font/google";
import HexBackground from "../app/components/Hexbackground";
import BootSequence from "./components/BootSequence";
import CommandPalette from "./components/CommandPalette";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function ClientBody({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <BootSequence />

      {/* Background, no props: follows the <html class="dark"> theme automatically */}
      <HexBackground />

      {/* Content */}
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>

      {/* Ctrl+K / ⌘K terminal */}
      <CommandPalette />
    </div>
  );
}
