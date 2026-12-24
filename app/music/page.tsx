import MusicPage from "../components/Musicpage";
import { buildMusicDataFromCache } from "../lib/music";
import musicCache from "../../content/music-cache.json";

export const metadata = {
  title: "Music",
  description: "My 2026 most played artists, albums, songs, and genres, from my Apple Music Replay",
};

export default function Page() {
  const data = buildMusicDataFromCache(musicCache as Record<string, unknown>);
  return <MusicPage data={data} />;
}
