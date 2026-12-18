import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Social link preview (LinkedIn, WhatsApp, X, Slack…), generated at build time.
export const alt = "Nithesh Naik: Software Engineer & AI Architect";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const [regular, semibold] = await Promise.all([
    readFile(join(process.cwd(), "app/assets/GeistMono-400.ttf")),
    readFile(join(process.cwd(), "app/assets/GeistMono-600.ttf")),
  ]);

  const green = "#4ade80";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0a0a0a",
          padding: 48,
          fontFamily: "Geist Mono",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            border: "1px solid #1f2937",
            borderRadius: 20,
            background: "#0d0d0d",
            overflow: "hidden",
          }}
        >
          {/* title bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "18px 28px",
              borderBottom: "1px solid #1f2937",
              color: "#6b7280",
              fontSize: 20,
            }}
          >
            <div style={{ width: 14, height: 14, borderRadius: 7, background: "#ef4444" }} />
            <div style={{ width: 14, height: 14, borderRadius: 7, background: "#f59e0b" }} />
            <div style={{ width: 14, height: 14, borderRadius: 7, background: "#22c55e" }} />
            <div style={{ marginLeft: 16, display: "flex" }}>nithesh@portfolio: ~</div>
          </div>

          {/* body */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "0 64px",
            }}
          >
            <div style={{ color: green, fontSize: 28, marginBottom: 18, display: "flex" }}>
              $ whoami
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                color: "#f0f0f0",
                fontSize: 88,
                fontWeight: 600,
                letterSpacing: -2,
                marginBottom: 18,
              }}
            >
              Nithesh Naik
              <div
                style={{
                  width: 22,
                  height: 80,
                  background: green,
                  marginLeft: 18,
                }}
              />
            </div>
            <div style={{ color: green, fontSize: 34, marginBottom: 28, display: "flex" }}>
              Software Engineer &amp; AI Architect
            </div>
            <div style={{ color: "#9ca3af", fontSize: 26, display: "flex" }}>
              multi-agent AI · distributed backends · full-stack
            </div>
          </div>

          {/* footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "18px 28px",
              borderTop: "1px solid #1f2937",
              color: "#6b7280",
              fontSize: 20,
            }}
          >
            <div style={{ display: "flex" }}>~/nithesh</div>
            <div style={{ display: "flex" }}>Bengaluru, IN</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist Mono", data: regular, weight: 400, style: "normal" },
        { name: "Geist Mono", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}
