// src/components/MovieCard.js
import { Link } from "react-router-dom";
import { getImageUrl } from "../services/tmdb";

export default function MovieCard({ movie }) {
  return (
    <Link to={`/movie/${movie.id}`} className="text-decoration-none">
      <div className="movie-card">
        <img
          src={getImageUrl(movie.poster_path, "w500")}
          alt={movie.title}
          className="img-fluid"
        />
        <div className="card-overlay">
          <div className="movie-title">{movie.title}</div>
          <div className="movie-rating">
            Rating: {movie.vote_average?.toFixed(1)} / 10
          </div>
        </div>
      </div>
    </Link>
  );
}