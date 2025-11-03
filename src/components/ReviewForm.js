// src/components/ReviewForm.js
import { useState } from "react";
import { Form, Button, Spinner, Alert } from "react-bootstrap";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../services/firebase";

export default function ReviewForm({ movie, onSuccess }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!auth.currentUser) {
      setError("You must be logged in to review.");
      return;
    }
    if (!comment.trim()) {
      setError("Please write a review.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await addDoc(collection(db, "movies", movie.id.toString(), "reviews"), {
        movieId: movie.id,
        movieTitle: movie.title,
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || "Anonymous",
        rating: Number(rating),
        comment: comment.trim(),
        timestamp: serverTimestamp(),
      });

      // SUCCESS → CALL onSuccess
      onSuccess();
    } catch (err) {
      console.error("Review error:", err);
      setError("Failed to submit review. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit} className="mt-4">
      {error && <Alert variant="danger">{error}</Alert>}

      <Form.Group className="mb-3">
        <Form.Label>Rating</Form.Label>
        <Form.Select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          disabled={submitting}
        >
          {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} Star{n > 1 ? "s" : ""}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Your Review</Form.Label>
        <Form.Control
          as="textarea"
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your thoughts..."
          disabled={submitting}
          required
        />
      </Form.Group>

      <Button
        type="submit"
        variant="primary"
        disabled={submitting}
        className="w-100"
      >
        {submitting ? (
          <>
            <Spinner animation="border" size="sm" /> Submitting...
          </>
        ) : (
          "Submit Review"
        )}
      </Button>
    </Form>
  );
}