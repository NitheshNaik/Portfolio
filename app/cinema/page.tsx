import CinemaPage, { MovieStatsData } from "../components/Cinemapage";
import movieStats from "../../content/movie-stats.json";

export const metadata = {
  title: "Cinema · Nithesh Naik",
  description: "My Letterboxd watch history, watchlist, and film stats",
};

export default function Page() {
  return <CinemaPage data={movieStats as unknown as MovieStatsData} />;
}
