// app/lib/site.ts
// Public base URL of the site, used for metadata, sitemap and robots.txt.
//
// Order of precedence:
//   1. NEXT_PUBLIC_SITE_URL: set this in Vercel if you add a custom domain
//   2. VERCEL_PROJECT_PRODUCTION_URL: provided automatically by Vercel
//   3. localhost for local development
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");
