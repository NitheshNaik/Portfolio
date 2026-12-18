# Nithesh Naik — Portfolio

Personal portfolio website built with Next.js, Tailwind CSS, and TypeScript.

## Features

- **Projects** with filter tabs, a detail panel per project (`/project#<id>`), and live-site previews on hover
- **Command palette**: press `Ctrl+K` / `⌘K` for a small terminal (`help`, `ls projects`, `open <id>`, `theme dark`…)
- **Cinema** (Letterboxd history) and **Music** (Apple Music Replay) pages
- Light / dark theme, one-time boot sequence, social link previews (Open Graph image), sitemap and robots.txt
- Keyboard accessible, respects reduced-motion settings

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS v4
- **Language:** TypeScript
- **Deployment:** Vercel

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build (also type-checks)
npm run lint
```

## Deploy to Vercel

1. Import the GitHub repository at [vercel.com/new](https://vercel.com/new). Vercel detects Next.js automatically: no build settings or `vercel.json` needed.
2. Deploy. The production URL is picked up automatically for link previews, the sitemap and robots.txt.
3. **Custom domain (optional):** add it under *Project → Settings → Domains*, then set the environment variable
   `NEXT_PUBLIC_SITE_URL=https://your-domain.com` and redeploy.

No other environment variables are required.

## Editing content

| What | Where |
| --- | --- |
| Projects (text, stack, highlights, links) | `app/lib/projects.ts` |
| Project screenshots | `public/projects/<id>.png` (1280×800) |
| Resume | `public/resume.pdf` |
| Experience, education, about | `app/components/HomePage.tsx` |
| Films | `content/movie-stats.json` |
| Music | `content/music-cache.json` (built by `scripts/build-music-stats.mjs`) |

Movie posters and album covers are resized by TMDB's and Apple's own CDNs (`app/lib/imageLoaders.ts`), so they don't use up Vercel's image-optimization quota.

## About

Software Engineer & AI Architect based in Bengaluru. I build full-stack products and AI agent systems — from multi-agent workflows to queue-based backends.

---

Built by Nithesh Naik
