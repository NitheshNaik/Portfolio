// app/lib/music.ts
import type {
  MusicStatsData,
  ReplayAlbum,
  ReplayArtist,
  ReplayGenre,
  ReplaySong,
} from "../components/Musicpage";

type RawSongEntry = {
  title?: unknown;
  artist?: unknown;
  album?: unknown;
  genre?: unknown;
  coverUrl?: unknown;
  releaseYear?: unknown;
  appleMusicUrl?: unknown;
  plays?: unknown;
  playCount?: unknown;
  explicit?: unknown;
};

function resolveArtistDisplayName(
  rawKeyName: string,
  songs: ReplaySong[],
): string {
  const lower = rawKeyName.trim().toLowerCase();

  // Exact match on song.artist
  const exact = songs.find((s) => s.artist.toLowerCase() === lower);
  if (exact) return exact.artist;

  // Partial match when song.artist lists collaborations ("A, B & C")
  const partial = songs.find((s) => s.artist.toLowerCase().includes(lower));
  if (partial) {
    const parts = partial.artist.split(/[,&]/).map((p) => p.trim());
    const matched = parts.find((p) => p.toLowerCase() === lower);
    if (matched) return matched;
  }

  return rawKeyName
    .split(" ")
    .map((word) =>
      word.length > 0 ? word[0].toUpperCase() + word.slice(1) : word,
    )
    .join(" ");
}

export function buildMusicDataFromCache(
  rawCache: Record<string, unknown>,
): MusicStatsData {
  const entries = Object.entries(rawCache);

  // 1. Extract cached songs in insertion order
  const topSongs: ReplaySong[] = [];
  for (const [key, value] of entries) {
    if (!key.startsWith("song::") || !value || typeof value !== "object") {
      continue;
    }
    const obj = value as RawSongEntry;
    const plays =
      typeof obj.plays === "number" && obj.plays > 0
        ? obj.plays
        : typeof obj.playCount === "number" && obj.playCount > 0
          ? obj.playCount
          : null;

    topSongs.push({
      rank: topSongs.length + 1,
      title: typeof obj.title === "string" && obj.title ? obj.title : "Unknown Track",
      artist:
        typeof obj.artist === "string" && obj.artist
          ? obj.artist
          : "Unknown Artist",
      album:
        typeof obj.album === "string" && obj.album.trim()
          ? obj.album.trim()
          : null,
      genre:
        typeof obj.genre === "string" && obj.genre.trim()
          ? obj.genre.trim()
          : null,
      coverUrl: typeof obj.coverUrl === "string" && obj.coverUrl ? obj.coverUrl : null,
      releaseYear:
        obj.releaseYear !== null &&
        obj.releaseYear !== undefined &&
        String(obj.releaseYear).trim() !== ""
          ? String(obj.releaseYear).trim()
          : null,
      appleMusicUrl:
        typeof obj.appleMusicUrl === "string" && obj.appleMusicUrl
          ? obj.appleMusicUrl
          : null,
      plays,
      explicit: typeof obj.explicit === "boolean" ? obj.explicit : false,
    });
  }

  // 2. Extract cached artists in insertion order, matching song:: tracks if needed
  const topArtists: ReplayArtist[] = [];
  for (const [key, value] of entries) {
    if (!key.startsWith("artist::")) continue;
    const rawKeyName = key.slice("artist::".length);
    const lower = rawKeyName.trim().toLowerCase();
    const displayName = resolveArtistDisplayName(rawKeyName, topSongs);

    const directCover = typeof value === "string" && value ? value : null;
    const matchedSongCover =
      topSongs.find(
        (s) => s.artist.toLowerCase().includes(lower) && Boolean(s.coverUrl),
      )?.coverUrl ?? null;

    topArtists.push({
      rank: topArtists.length + 1,
      name: displayName,
      minutes: null,
      coverUrl: directCover ?? matchedSongCover,
    });
  }

  // 3. Group song:: entries by album (ignoring empty album strings), deduplicating by album + artist
  const albumMap = new Map<string, ReplayAlbum>();
  for (const song of topSongs) {
    if (!song.album) continue;
    const dedupeKey = `${song.album.toLowerCase()}::${song.artist.toLowerCase()}`;
    const existing = albumMap.get(dedupeKey);
    if (!existing) {
      albumMap.set(dedupeKey, {
        rank: albumMap.size + 1,
        title: song.album,
        artist: song.artist,
        minutes: null,
        explicit: Boolean(song.explicit),
        coverUrl: song.coverUrl,
        releaseYear: song.releaseYear ?? null,
        genre: song.genre ?? null,
        appleMusicUrl: song.appleMusicUrl ?? null,
      });
    } else if (!existing.coverUrl && song.coverUrl) {
      existing.coverUrl = song.coverUrl;
    }
  }
  const topAlbums = Array.from(albumMap.values());

  // 4. Aggregate unique genres sorted by track count descending
  const genreCounts = new Map<string, number>();
  for (const song of topSongs) {
    if (!song.genre) continue;
    genreCounts.set(song.genre, (genreCounts.get(song.genre) ?? 0) + 1);
  }
  const topGenres: ReplayGenre[] = Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, count], idx) => ({
      rank: idx + 1,
      name,
      count,
    }));

  return {
    year: 2026,
    topArtists,
    topAlbums,
    topSongs,
    topGenres,
  };
}
