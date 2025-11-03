// src/pages/AddReview.js
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Container, Alert, Spinner } from "react-bootstrap";
import { getMovieDetails } from "../services/tmdb";
import ReviewForm from "../components/ReviewForm";
import { auth } from "../services/firebase";

export default function AddReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  // Redirect if not logged in
  useEffect(() => {
    if (!auth.currentUser) {
      navigate(`/login?redirect=/movie/${id}/review`);
    }
  }, [id, navigate]);

  // Fetch movie
  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const data = await getMovieDetails(id);
        setMovie(data);
      } catch (err) {
        console.error("Failed to load movie:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [id]);

  if (!auth.currentUser) {
    return (
      <Container className="my-5 text-center">
        <Alert variant="warning">
          <strong>Please log in to write a review.</strong>
          <br />
          <a href={`/login?redirect=/movie/${id}/review`} className="btn btn-primary mt-3">
            Login Now
          </a>
        </Alert>
      </Container>
    );
  }

  if (loading) return <Spinner animation="border" className="d-block mx-auto my-5" />;
  if (!movie) return <Alert variant="danger">Movie not found</Alert>;

  return (
    <Container className="my-5">
      <h2>Review: {movie.title}</h2>
      <ReviewForm
        movie={movie}
        onSuccess={() => navigate(`/movie/${id}`)}
      />
    </Container>
  );
}