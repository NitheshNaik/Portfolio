// scripts/build-music-stats.mjs
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const inputPath = path.join(rootDir, "content", "replay-input.json");
const cachePath = path.join(rootDir, "content", "music-cache.json");
const outputPath = path.join(rootDir, "content", "music-stats.json");

const replayInput = JSON.parse(fs.readFileSync(inputPath, "utf8"));
const cache = fs.existsSync(cachePath)
  ? JSON.parse(fs.readFileSync(cachePath, "utf8"))
  : {};

function to600(url) {
  if (!url) return null;
  return url.replace(/\/\d+x\d+bb\./, "/600x600bb.");
}

async function searchItunes(term, entity) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=${entity}&limit=8`;
  try {
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.results) ? data.results : [];
  } catch {
    return [];
  }
}

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

const OVERRIDES = {
  "song::earfquake::tyler, the creator": {
    title: "EARFQUAKE",
    artist: "Tyler, The Creator",
    album: "IGOR",
    genre: "Hip-Hop/Rap",
    coverUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/0c/06/05/0c060581-6242-6a2a-a677-20170f2cf8da/886447710180.jpg/600x600bb.jpg",
    releaseYear: "2019",
    appleMusicUrl:
      "https://music.apple.com/us/album/earfquake/1463409338?i=1463409350&uo=4",
  },
  "song::new person, same old mistakes::tame impala": {
    title: "New Person, Same Old Mistakes",
    artist: "Tame Impala",
    album: "Currents",
    genre: "Alternative",
    coverUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/a8/2e/b4/a82eb490-f30a-a321-461a-0383c88fec95/15UMGIM23316.rgb.jpg/600x600bb.jpg",
    releaseYear: "2015",
    appleMusicUrl:
      "https://music.apple.com/us/album/new-person-same-old-mistakes/1440838039?i=1440838708&uo=4",
  },
  "album::25 in 26 - ep::reble": {
    title: "25 IN 26 - EP",
    artist: "Reble",
    genre: "Hip-Hop/Rap",
    coverUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/ac/2a/3f/ac2a3f4a-1010-baf2-5ee6-12de2f696771/075679548078.jpg/600x600bb.jpg",
    releaseYear: "2026",
    appleMusicUrl: "https://music.apple.com/in/album/25-in-26-ep/6829067990",
  },
  "album::ek tha raja::badshah": {
    title: "Ek Tha Raja",
    artist: "Badshah",
    genre: "Hip-Hop/Rap",
    coverUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/a9/c7/32/a9c732cc-d880-1ee4-ff22-d01593ac6341/24UMGIM22464.rgb.jpg/600x600bb.jpg",
    releaseYear: "2024",
    appleMusicUrl: "https://music.apple.com/in/album/ek-tha-raja/1736449575",
  },
};

async function resolveSongMeta(song) {
  const cacheKey =
    song.cacheKey ||
    `song::${song.title.toLowerCase()}::${song.artist.toLowerCase()}`;
  if (OVERRIDES[cacheKey]) {
    cache[cacheKey] = OVERRIDES[cacheKey];
    return { cacheKey, meta: OVERRIDES[cacheKey] };
  }
  const existing = cache[cacheKey];

  if (existing && existing.coverUrl) {
    return { cacheKey, meta: existing };
  }

  const results = await searchItunes(`${song.title} ${song.artist}`, "song");
  const targetTitle = norm(song.title.replace(/\(feat\.[^)]+\)/i, ""));
  const targetArtist = norm(song.artist.split(/[&,]/)[0]);

  const best =
    results.find(
      (r) =>
        norm(r.trackName).includes(targetTitle) &&
        norm(r.artistName).includes(targetArtist),
    ) ||
    results.find((r) => norm(r.trackName).includes(targetTitle)) ||
    results[0];

  if (best) {
    const meta = {
      title: song.title,
      artist: song.artist,
      album: best.collectionName || existing?.album || "",
      genre: best.primaryGenreName || existing?.genre || "Other",
      coverUrl: to600(best.artworkUrl100) || existing?.coverUrl || null,
      releaseYear: best.releaseDate
        ? String(best.releaseDate).slice(0, 4)
        : existing?.releaseYear || null,
      appleMusicUrl: best.trackViewUrl || existing?.appleMusicUrl || null,
    };
    cache[cacheKey] = meta;
    return { cacheKey, meta };
  }

  return {
    cacheKey,
    meta: existing || {
      title: song.title,
      artist: song.artist,
      album: "",
      genre: "Other",
      coverUrl: null,
      releaseYear: null,
      appleMusicUrl: null,
    },
  };
}

async function resolveAlbumMeta(album) {
  const cacheKey = `album::${album.title.toLowerCase()}::${album.artist.toLowerCase()}`;
  if (OVERRIDES[cacheKey]) {
    cache[cacheKey] = OVERRIDES[cacheKey];
    return OVERRIDES[cacheKey];
  }
  const existing = cache[cacheKey];
  if (existing && existing.coverUrl) {
    return existing;
  }

  const results = await searchItunes(`${album.title} ${album.artist}`, "album");
  const targetTitle = norm(album.title.replace(/\(feat\.[^)]+\)|-\s*(single|ep)/gi, ""));
  const targetArtist = norm(album.artist.split(/[&,]/)[0]);

  let best =
    results.find(
      (r) =>
        norm(r.collectionName).includes(targetTitle) &&
        norm(r.artistName).includes(targetArtist),
    ) ||
    results.find((r) => norm(r.collectionName).includes(targetTitle)) ||
    results[0];

  // Fallback to song search for singles
  if (!best) {
    const songResults = await searchItunes(
      `${album.title.replace(/-\s*(single|ep)/gi, "")} ${album.artist}`,
      "song",
    );
    best =
      songResults.find((r) => norm(r.artistName).includes(targetArtist)) ||
      songResults[0];
  }

  const meta = {
    title: album.title,
    artist: album.artist,
    genre: best?.primaryGenreName || existing?.genre || null,
    coverUrl: to600(best?.artworkUrl100) || existing?.coverUrl || null,
    releaseYear: best?.releaseDate
      ? String(best.releaseDate).slice(0, 4)
      : existing?.releaseYear || null,
    appleMusicUrl:
      best?.collectionViewUrl || best?.trackViewUrl || existing?.appleMusicUrl || null,
  };
  cache[cacheKey] = meta;
  return meta;
}

async function main() {
  // 1. Apply any track overrides to cache before scanning remaining cached songs
  for (const [k, v] of Object.entries(OVERRIDES)) {
    cache[k] = v;
  }

  const cachedSongs = Object.entries(cache)
    .filter(([k]) => k.startsWith("song::"))
    .map(([k, v]) => ({ key: k, ...v }));

  // 2. Resolve Top Songs #1..#12 from screenshots
  const resolvedTopSongs = [];
  const usedSongKeys = new Set();

  for (const song of replayInput.topSongs) {
    const { cacheKey, meta } = await resolveSongMeta(song);
    usedSongKeys.add(cacheKey);
    resolvedTopSongs.push({
      rank: song.rank,
      title: song.title,
      artist: song.artist,
      album: meta.album || null,
      genre: meta.genre || null,
      coverUrl: meta.coverUrl || null,
      releaseYear: meta.releaseYear || null,
      appleMusicUrl: meta.appleMusicUrl || null,
      plays: song.plays,
      explicit: Boolean(song.explicit),
    });
  }

  // Append remaining cached songs from music-cache.json (#13..50) without fabricating plays
  let nextRank = resolvedTopSongs.length + 1;
  for (const s of cachedSongs) {
    if (usedSongKeys.has(s.key)) continue;
    // Skip old mismatched earfquake entry if already replaced by #2
    if (s.key === "song::earfquake::tyler, the creator") continue;
    resolvedTopSongs.push({
      rank: nextRank++,
      title: s.title,
      artist: s.artist,
      album: s.album || null,
      genre: s.genre || null,
      coverUrl: s.coverUrl || null,
      releaseYear: s.releaseYear || null,
      appleMusicUrl: s.appleMusicUrl || null,
      plays: null,
      explicit: false,
    });
  }

  // 3. Resolve Top Albums
  const resolvedTopAlbums = [];
  for (const album of replayInput.topAlbums) {
    const meta = await resolveAlbumMeta(album);
    resolvedTopAlbums.push({
      rank: album.rank,
      title: album.title,
      artist: album.artist,
      minutes: album.minutes,
      explicit: Boolean(album.explicit),
      coverUrl: meta.coverUrl || null,
      releaseYear: meta.releaseYear || null,
      genre: meta.genre || null,
      appleMusicUrl: meta.appleMusicUrl || null,
    });
  }

  // 4. Resolve Top Artists (with fallback to matching song/album cover when artist cover is null)
  const resolvedTopArtists = replayInput.topArtists.map((artist) => {
    const directCover = cache[artist.cacheKey] || null;
    const lowerName = artist.name.toLowerCase();
    const fallbackCover =
      directCover ||
      resolvedTopAlbums.find((a) => a.artist.toLowerCase().includes(lowerName))
        ?.coverUrl ||
      resolvedTopSongs.find((s) => s.artist.toLowerCase().includes(lowerName))
        ?.coverUrl ||
      null;

    // Keep Kanye West's iconic Donda-style dark card feel or allow fallback; wait:
    // In screenshot, #2 Kanye West is pure black because his Apple Music artist photo is black,
    // while music-cache.json has 808s cover for kanye west. Preserve directCover when present.
    return {
      rank: artist.rank,
      name: artist.name,
      minutes: artist.minutes,
      coverUrl: directCover ?? fallbackCover,
    };
  });

  const stats = {
    year: replayInput.year,
    topArtists: resolvedTopArtists,
    topAlbums: resolvedTopAlbums,
    topSongs: resolvedTopSongs.slice(0, 50),
    topGenres: replayInput.topGenres,
  };

  fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2) + "\n", "utf8");
  fs.writeFileSync(outputPath, JSON.stringify(stats, null, 2) + "\n", "utf8");
  console.log(
    `Generated music-stats.json: ${stats.topArtists.length} artists, ${stats.topAlbums.length} albums, ${stats.topSongs.length} songs, ${stats.topGenres.length} genres.`,
  );
}

main();
