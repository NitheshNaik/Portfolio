"use client";
import { useState, useEffect } from "react";
import Header from "../components/header";

export default function Resume() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div>
      <Header />
      <main id="main" className="flex flex-col justify-center items-center p-4 pt-25">
        {loading && (
          <div className="w-full max-w-[800px] h-[1100px] animate-pulse bg-gray-500 rounded-xl"></div>
        )}
        {/* Absolute path so it resolves regardless of trailing slash */}
        <embed
          src="/resume.pdf"
          type="application/pdf"
          title="Resume of Nithesh Naik (PDF)"
          className={`w-full max-w-[800px] h-[80vh] sm:h-[1100px] rounded-xl ${loading ? "hidden" : "block"}`}
        />
        <a
          href="/resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 font-mono text-xs text-gray-500 hover:opacity-75 transition-opacity"
        >
          &gt; open / download pdf
        </a>
      </main>
    </div>
  );
}
