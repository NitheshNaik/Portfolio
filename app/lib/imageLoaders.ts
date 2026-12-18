// app/lib/imageLoaders.ts
//
// TMDB and Apple Music already serve images at any size we ask for, so we
// request the right size straight from their CDNs instead of sending every
// poster/cover through Vercel's image optimizer (which has a monthly quota
// on the Hobby plan, and the cinema page alone has 450+ posters).

import type { ImageLoaderProps } from "next/image";

const TMDB_SIZES = [92, 154, 185, 342, 500, 780];

/** Use as `<Image loader={remoteImageLoader} … />` for TMDB / Apple Music URLs. */
export function remoteImageLoader({ src, width }: ImageLoaderProps): string {
  // https://image.tmdb.org/t/p/w500/abc.jpg → pick the nearest size ≥ width
  if (src.includes("image.tmdb.org/t/p/")) {
    // cap at w780: "original" posters can be several MB and are never needed here
    const size = TMDB_SIZES.find((s) => s >= width) ?? 780;
    return src.replace(/\/t\/p\/(w\d+|original)\//, `/t/p/w${size}/`);
  }

  // https://is1-ssl.mzstatic.com/…/600x600bb.jpg → {width}x{width}bb.jpg
  if (src.includes("mzstatic.com/")) {
    const w = Math.min(Math.max(Math.round(width), 60), 1200);
    return src.replace(/\/\d+x\d+(bb|cc|sr)?\.(jpg|jpeg|png|webp)$/i, `/${w}x${w}bb.jpg`);
  }

  return src;
}
