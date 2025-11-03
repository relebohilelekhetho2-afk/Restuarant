// src/pages/Home.js
import { useEffect, useState } from "react";
import { Container, Row, Col, Spinner } from "react-bootstrap";
import MovieCard from "../components/MovieCard";
import { getPopularMovies } from "../services/tmdb";

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const data = await getPopularMovies();
        setMovies(data.results.slice(0, 20));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  if (loading) {
    return (
      <Container className="my-5">
        <div className="section-title">Popular on ReviewHub</div>
        <div className="movie-row d-flex">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="movie-card skeleton">
              <div className="skeleton-img"></div>
            </div>
          ))}
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="px-4">
      <div className="section-title">Popular on ReviewHub</div>
      <div className="movie-row d-flex">
        <Row className="flex-nowrap">
          {movies.map((movie) => (
            <Col key={movie.id}>
              <MovieCard movie={movie} />
            </Col>
          ))}
        </Row>
      </div>
    </Container>
  );
}