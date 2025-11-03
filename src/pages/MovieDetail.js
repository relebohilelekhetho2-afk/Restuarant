// src/pages/MovieDetail.js
import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Image,
  Badge,
  Button,
  Spinner,
  Alert,
} from "react-bootstrap";
import { getMovieDetails, getImageUrl } from "../services/tmdb";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db, auth } from "../services/firebase";
import ReviewList from "../components/ReviewList";

export default function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Validate ID
  useEffect(() => {
    if (!id || isNaN(id)) {
      setError("Invalid movie ID");
      setLoading(false);
    }
  }, [id]);

  // Fetch Movie from TMDb
  useEffect(() => {
    const fetchMovie = async () => {
      if (!id || isNaN(id)) return;

      try {
        const data = await getMovieDetails(id);
        if (data && data.success === false) {
          setError("Movie not found on TMDb");
        } else if (data && data.id) {
          setMovie(data);
        } else {
          setError("Failed to load movie");
        }
      } catch (err) {
        console.error("TMDb error:", err);
        setError("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchMovie();
  }, [id]);

  // Fetch Reviews from Firestore
  useEffect(() => {
    if (!movie) return;

    const q = query(
      collection(db, "movies", id, "reviews"),
      orderBy("timestamp", "desc")
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setReviews(data);
      },
      (err) => {
        console.error("Reviews error:", err);
      }
    );

    return unsub;
  }, [id, movie]);

  // Auto-redirect on error
  useEffect(() => {
    if (!loading && error) {
      const timer = setTimeout(() => navigate("/"), 4000);
      return () => clearTimeout(timer);
    }
  }, [loading, error, navigate]);

  // Loading
  if (loading) {
    return (
      <Container className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted">Loading movie details...</p>
      </Container>
    );
  }

  // Error
  if (error) {
    return (
      <Container className="text-center my-5">
        <Alert variant="danger">
          <h4>Oops!</h4>
          <p>{error}</p>
          <p className="text-muted">Redirecting to home in 4 seconds...</p>
          <Link to="/" className="btn btn-outline-primary">
            Go Home Now
          </Link>
        </Alert>
      </Container>
    );
  }

  // Main Content
  return (
    <Container className="my-5">
      <Row className="g-5">
        {/* Poster */}
        <Col md={4}>
          <Image
            src={getImageUrl(movie.poster_path, "w500")}
            alt={movie.title}
            fluid
            rounded
            className="shadow-lg"
            style={{ borderRadius: "16px", maxHeight: "600px", objectFit: "cover" }}
          />
        </Col>

        {/* Details */}
        <Col md={8}>
          <h1 className="display-5 fw-bold text-primary">{movie.title}</h1>
          {movie.tagline && (
            <p className="lead text-muted fst-italic">"{movie.tagline}"</p>
          )}
          <p className="text-dark">{movie.overview || "No overview available."}</p>

          <div className="mb-4">
            <Badge bg="success" className="me-2 fs-6">
              Rating: {movie.vote_average?.toFixed(1)} / 10
            </Badge>
            <Badge bg="secondary" className="fs-6">
              {movie.release_date?.split("-")[0] || "Year Unknown"}
            </Badge>
          </div>

          {/* Write Review Button */}
          {auth.currentUser ? (
            <Link to={`/movie/${id}/review`}>
              <Button variant="primary" size="lg" className="me-2">
                Write a Review
              </Button>
            </Link>
          ) : (
            <Button
              variant="outline-primary"
              size="lg"
              onClick={() =>
                navigate(`/login?redirect=/movie/${id}/review`)
              }
            >
              Login to Review
            </Button>
          )}
        </Col>
      </Row>

      <hr className="my-5" />

      {/* Reviews Section */}
      <h3 className="mb-4 text-primary fw-bold">
        User Reviews ({reviews.length})
      </h3>

      {reviews.length === 0 ? (
        <Alert variant="light" className="text-center p-4">
          <h5>No reviews yet</h5>
          <p>
            {auth.currentUser ? (
              <Link to={`/movie/${id}/review`}>Be the first to review!</Link>
            ) : (
              "Log in to write a review."
            )}
          </p>
        </Alert>
      ) : (
        <ReviewList
          reviews={reviews}
          movieId={id}
          onUpdate={() => {
            // onSnapshot auto-updates, no need to refetch
          }}
        />
      )}
    </Container>
  );
}