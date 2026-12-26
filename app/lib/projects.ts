// app/lib/projects.ts
// Single source of truth for projects — used by /project and the command palette.

export type ProjectTag = "ai" | "backend" | "full-stack" | "desktop";

export type Project = {
  slug: string;
  title: string;
  category: string;
  desc: string;
  tags: ProjectTag[];
  stack: string[];
  highlights: string[];
  github?: string;
  live?: string;
  /** Screenshot under /public, ideally 16:10 (1280x800). */
  image?: string;
  /** Short note shown under the live link, e.g. cold-start warnings. */
  liveNote?: string;
  span?: "wide" | "normal";
};

export const PROJECTS: Project[] = [
  {
    slug: "nexus-agent",
    title: "Nexus Agent",
    category: "AI / Multi-Agent",
    desc: "Tailors your resume to a specific job: five LangGraph.js agents with Gemini embeddings and a critic loop produce a fact-checked resume, a LinkedIn outreach message, and a match analysis, streamed live to the browser.",
    tags: ["ai", "full-stack"],
    stack: ["LangGraph.js", "Google Gemini", "Firecrawl", "React", "Node.js"],
    highlights: [
      "Five agents: Scout reads the job, Matchmaker finds evidence, Tailor writes, Critic fact-checks, Ghostwriter drafts outreach.",
      "Critic loop scores each draft against the original resume and rejects invented experience (up to 3 rewrites, best kept).",
      "Semantic search over the resume with Gemini embeddings; agent progress streams live to the browser.",
      "Private by design: resumes and results stay in the browser's localStorage, never on the server.",
    ],
    github: "https://github.com/NitheshNaik/nexus-agent",
    live: "https://nexus-agent-ruddy-one.vercel.app",
    image: "/projects/nexus-agent.png",
    span: "wide",
  },
  {
    slug: "copordrop",
    title: "CopOrDrop",
    category: "AI / Personal Stylist",
    desc: "Digital wardrobe and AI stylist that runs on your own computer: photograph your clothes, get outfits scored for colour, fit and weather, and check whether something is worth buying. Next.js, PostgreSQL and a Python worker.",
    tags: ["ai", "full-stack"],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle", "FastAPI", "Ollama", "Docker"],
    highlights: [
      "Outfit scores for colour, fit, weather and taste come from tested code, not from a language model.",
      "Pre-purchase check counts the new outfits a garment would add and flags near-duplicates in your closet.",
      "Local AI removes photo backgrounds and suggests tags; anything you have confirmed is never overwritten.",
      "Handles Indian and Western clothing together, from kurtas and dupattas to shirts and sneakers.",
    ],
    github: "https://github.com/NitheshNaik/CopOrDrop",
  },
  {
    slug: "timeline-video",
    title: "Timeline Video",
    category: "Desktop / Maps & Video",
    desc: "Turns a Google Maps Timeline export into a video: a glowing dot retraces everywhere you went, leaving a fading trail on the map. Runs on your own computer with no account or API key. Python, NumPy, OpenCV and ffmpeg.",
    tags: ["desktop"],
    stack: ["Python", "NumPy", "SciPy", "OpenCV", "ffmpeg", "OpenFreeMap"],
    highlights: [
      "Cleans up GPS errors; the Streets view fits the trail to real roads and railways with the Viterbi algorithm.",
      "Four views, from close-up streets to the whole route, in 720p to 4K and wide, tall or square.",
      "Live preview with estimated render time and file size; up to four processes render in parallel.",
      "Private by design: the app never uploads your location file, it only downloads map tiles.",
    ],
    github: "https://github.com/NitheshNaik/TimeLine",
    image: "/projects/timeline-studio.png",
  },
  {
    slug: "safeher",
    title: "SafeHer",
    category: "Full-Stack Web / Social Impact",
    desc: "Women's safety web app with a one-tap SOS that shares location by SMS/WhatsApp, Twilio alerts, Indian legal rights in plain language, health tools, and a Gemini assistant. React, Express and MongoDB.",
    tags: ["full-stack", "ai"],
    stack: ["React 19", "Express 5", "MongoDB", "Twilio", "Gemini", "PyTorch"],
    highlights: [
      "SOS with a 3-second countdown, then location sharing and one-tap 112 / SMS / WhatsApp to contacts.",
      "Works before sign-up: an account only adds device sync and automatic Twilio texts.",
      "13 Indian laws in plain language, plus an in-browser neural network for an ultrasound demo.",
      "Quick-exit button that instantly leaves the site for a neutral page.",
    ],
    github: "https://github.com/NitheshNaik/SafeHer",
    live: "https://safeher-pied-eta.vercel.app",
    image: "/projects/safeher.png",
  },
  {
    slug: "nandotsav-judging",
    title: "Nandotsav Judging Portal",
    category: "Full-Stack Web / Real-Time Systems",
    desc: "Role-based judging platform for a school cultural festival: judges score on their phones, results tally automatically, with CSV imports, room locking, a leaderboard, and admin-judge messaging. Express, EJS and MySQL.",
    tags: ["full-stack", "backend"],
    stack: ["Node.js", "Express 5", "EJS", "MySQL", "bcrypt"],
    highlights: [
      "Replaced paper score sheets: judges score on their own phones and totals add up automatically.",
      "Admin dashboard with CSV student import, room assignment, closable rooms that lock scores.",
      "Leaderboard by total or per-judge average, with CSV export and a print view.",
      "Server-side validation of scoring limits; sessions stored in MySQL.",
    ],
    github: "https://github.com/NitheshNaik/judgingApplication",
    live: "https://nandotsav-judging.onrender.com",
    liveNote: "Hosted on Render's free plan, first load can take ~1 min.",
    image: "/projects/judging.png",
  },
  {
    slug: "namma-discover",
    title: "NammaDiscover",
    category: "Full-Stack Web / Internship",
    desc: "Hyper-local Karnataka tourism platform featuring verified video lifecycle (Cloudinary & FFmpeg), Mapbox interactive maps, and geospatial queries.",
    tags: ["full-stack"],
    stack: ["MongoDB", "Express", "React", "Node.js", "Cloudinary", "FFmpeg", "Mapbox"],
    highlights: [
      "Built during my Product Development internship at Xcelerator.",
      "Full video lifecycle (upload, processing, storage, playback) with Cloudinary and FFmpeg.",
      "Geospatial MongoDB queries and aggregation pipelines for location-based recommendations.",
      "Interactive Mapbox maps for discovering hidden places across Karnataka.",
    ],
    github: "https://github.com/NitheshNaik/Namma-Discover",
    live: "https://namma-discover.vercel.app",
    image: "/projects/namma-discover-app.png",
    span: "wide",
  },
  {
    slug: "vriddhi",
    title: "Vriddhi",
    category: "Full-Stack Web / Small Business",
    desc: "Daily sales ledger for small shops: tap an item to record a sale (cash or UPI), manage inventory with photos, and see daily, weekly and monthly reports. Items are cached on-device in IndexedDB for slow networks.",
    tags: ["full-stack"],
    stack: ["React 19", "TanStack Query", "Dexie", "Express 5", "MongoDB"],
    highlights: [
      "One tap to record a sale, with per-sale price overrides, cash/UPI split, and instant undo.",
      "Reports for today, this week and this month, a 7-day chart, and best sellers (in Indian time).",
      "Items and photos cached in IndexedDB so the shop works smoothly on slow networks.",
      "Email sign-up with 6-digit codes, password reset, and self-service account deletion.",
    ],
    github: "https://github.com/NitheshNaik/Vriddhi",
    live: "https://vriddhi-mauve.vercel.app",
    image: "/projects/vriddhi-landing.png",
    span: "wide",
  },
  {
    slug: "trackr",
    title: "Trackr: Job Tracker",
    category: "Full-Stack Web / MERN",
    desc: "MERN app for tracking job applications through applied, interviewing, offered and rejected stages, with follow-up reminders, response-rate analytics, and JWT auth.",
    tags: ["full-stack"],
    stack: ["React 19", "Vite", "Tailwind CSS", "Express", "MongoDB", "JWT"],
    highlights: [
      "Pipeline view across applied, interviewing, offered and rejected.",
      "Follow-up reminders so no application goes cold.",
      "Analytics for response and rejection rates.",
      "JWT auth with bcrypt hashing and email-based password reset.",
    ],
    github: "https://github.com/NitheshNaik/job-tracker",
    live: "https://job-tracker-chi-five.vercel.app",
    image: "/projects/trackr-landing.png",
    span: "wide",
  },
  {
    slug: "mailgun",
    title: "MailGun",
    category: "Backend / Distributed Systems",
    desc: "Queue-driven bulk email platform: an Express API enqueues jobs to a BullMQ worker over Redis, rotating Gmail, Brevo and Mailjet SMTP across parallel groups, with SQLite persistence and pause/resume from a live dashboard.",
    tags: ["backend"],
    stack: ["Node.js", "Express", "BullMQ", "Redis", "SQLite", "Nodemailer", "React"],
    highlights: [
      "API returns immediately; a separate BullMQ worker does the sending.",
      "Multi-provider SMTP rotation across up to 4 parallel groups with per-provider daily quotas.",
      "Jobs persisted in SQLite: they survive worker restarts and can be paused, resumed or stopped.",
      "Live dashboard with provider capacity bars and sent / failed / pending counters.",
    ],
    github: "https://github.com/NitheshNaik/mail-gun",
    image: "/projects/mailgun-app.png",
    span: "wide",
  },
  {
    slug: "lyrx",
    title: "lyrx",
    category: "Desktop / Windows App",
    desc: "Transparent, click-through, always-on-top lyrics overlay for Windows, built with C#, WinUI 3 and Win2D. It syncs with Spotify, YouTube and Apple Music through the system media session, with kinetic typography tinted by album art.",
    tags: ["desktop"],
    stack: [".NET 8", "C#", "WinUI 3", "Win2D", "LRCLIB API"],
    highlights: [
      "Word-by-word kinetic typography with eased scaling, rendered on the GPU via Win2D.",
      "Click-through transparent window using Win32 extended styles and DWM frame extension.",
      "System-wide sync through Windows GSMTC: works with any media player.",
      "Backdrop tinted live from album art using median-cut palette extraction.",
    ],
    github: "https://github.com/NitheshNaik/lyrx",
  },
  {
    slug: "carbonlens",
    title: "CarbonLens",
    category: "Full-Stack Web / Sustainability",
    desc: "Carbon footprint platform that scans receipts with AI to estimate the emissions of everyday purchases, with category breakdowns, trend charts, gamified rewards, and a guidance chatbot. Node.js, Express, MySQL and Python.",
    tags: ["full-stack", "ai"],
    stack: ["Node.js", "Express", "EJS", "MySQL", "Python"],
    highlights: [
      "AI receipt scanning to estimate the carbon cost of purchases.",
      "Breakdowns by product category, plus daily, weekly and monthly trends.",
      "Gamification with points, badges and leaderboards.",
      "Chatbot with guidance on reducing your footprint.",
    ],
    github: "https://github.com/NitheshNaik/CarbonLens",
  },
  {
    slug: "expense-api",
    title: "Smart Expense Tracker API",
    category: "Backend / Take-home Build",
    desc: "Production-ready REST API for personal expense management built with FastAPI, Pytest test suite, and GitHub Actions CI pipeline.",
    tags: ["backend"],
    stack: ["Python", "FastAPI", "Pytest"],
    highlights: [
      "Create, list, total and delete expenses, with optional category filtering.",
      "Interactive Swagger docs out of the box.",
      "Zero-setup local run with in-memory storage.",
    ],
    github: "https://github.com/NitheshNaik/diligent-expense-api",
  },
  {
    slug: "vehicle-rental",
    title: "Vehicle Rental System",
    category: "Java OOP / Systems",
    desc: "Object-oriented Java application modeling polymorphic vehicle rentals, cost calculation algorithms, and vehicle reservation management.",
    tags: ["backend"],
    stack: ["Java"],
    highlights: [
      "Models a rental company with inheritance, polymorphism and encapsulation.",
      "Per-vehicle cost calculation and reservation management.",
    ],
    github: "https://github.com/NitheshNaik/Vehicle-Rental-System",
  },
];

export const FILTERS: { id: "all" | "live" | ProjectTag; label: string }[] = [
  { id: "all", label: "all" },
  { id: "live", label: "live" },
  { id: "ai", label: "ai" },
  { id: "backend", label: "backend" },
  { id: "full-stack", label: "full-stack" },
  { id: "desktop", label: "desktop" },
];
