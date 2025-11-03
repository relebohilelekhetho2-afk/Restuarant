// src/pages/MyReviews.js
import { useEffect, useState } from "react";
import {
  Container,
  Alert,
  Spinner,
  Card,
  Row,
  Col,
  Button,
  Modal,
  Form,
  Badge,
} from "react-bootstrap";
import { auth, db } from "../services/firebase";
import {
  collectionGroup,
  query,
  where,
  orderBy,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { Link } from "react-router-dom";

export default function MyReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Edit Modal
  const [showEdit, setShowEdit] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  // Delete Modal
  const [showDelete, setShowDelete] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const fetchReviews = async () => {
      if (!auth.currentUser) {
        setError("Please log in to view your reviews.");
        setLoading(false);
        return;
      }

      try {
        const q = query(
          collectionGroup(db, "reviews"),
          where("userId", "==", auth.currentUser.uid),
          orderBy("timestamp", "desc")
        );
        const snap = await getDocs(q);
        const data = snap.docs.map((d) => {
          const rev = d.data();
          return {
            id: d.id,
            movieId: d.ref.parent.parent.id,
            movieTitle: rev.movieTitle || "Unknown Movie",
            rating: rev.rating,
            comment: rev.comment,
            timestamp: rev.timestamp,
          };
        });
        setReviews(data);
      } catch (err) {
        console.error("MYREVIEWS ERROR:", err);
        if (err.message.includes("index")) {
          setError(
            <>
              <strong>Creating index...</strong>
              <p>
                Please wait 2 minutes and refresh.{" "}
                <Button
                  variant="link"
                  size="sm"
                  className="p-0"
                  onClick={() => window.location.reload()}
                >
                  Refresh now
                </Button>
              </p>
              <a
                href="https://console.firebase.google.com/project/movie-9e036/firestore/indexes"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-outline-primary"
              >
                View Indexes
              </a>
            </>
          );
        } else {
          setError(`Failed: ${err.message}`);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  // === EDIT ===
  const startEdit = (r) => {
    setEditingId(r.id);
    setEditRating(r.rating);
    setEditComment(r.comment);
    setShowEdit(true);
  };

  const saveEdit = async () => {
    try {
      const review = reviews.find((r) => r.id === editingId);
      const ref = doc(db, "movies", review.movieId, "reviews", editingId);
      await updateDoc(ref, {
        rating: Number(editRating),
        comment: editComment.trim(),
        timestamp: serverTimestamp(),
      });
      setShowEdit(false);
      window.location.reload();
    } catch (err) {
      alert("Failed to update");
    }
  };

  // === DELETE ===
  const confirmDelete = (id) => {
    setDeletingId(id);
    setShowDelete(true);
  };

  const executeDelete = async () => {
    try {
      const review = reviews.find((r) => r.id === deletingId);
      await deleteDoc(doc(db, "movies", review.movieId, "reviews", deletingId));
      setShowDelete(false);
      window.location.reload();
    } catch (err) {
      alert("Failed to delete");
    }
  };

  // Not logged in
  if (!auth.currentUser) {
    return (
      <Container className="my-5 text-center">
        <Alert variant="info">
          <strong>Please log in</strong> to view your reviews.
          <br />
          <Link to="/login" className="btn btn-netflix mt-3">
            Login Now
          </Link>
        </Alert>
      </Container>
    );
  }

  // Loading
  if (loading) {
    return (
      <Container className="text-center my-5">
        <Spinner animation="border" variant="light" />
        <p className="mt-3 text-muted">Loading your reviews...</p>
      </Container>
    );
  }

  // Error
  if (error) {
    return (
      <Container className="my-5">
        <Alert variant="warning" className="text-center">
          {error}
        </Alert>
      </Container>
    );
  }

  // No reviews
  if (reviews.length === 0) {
    return (
      <Container className="my-5 text-center">
        <Alert variant="light">
          <h5>You haven't written any reviews yet!</h5>
          <p>
            <Link to="/">Browse movies</Link> and share your thoughts.
          </p>
        </Alert>
      </Container>
    );
  }

  // Reviews List
  return (
    <Container className="my-5">
      <h2 className="section-title mb-4">My Reviews ({reviews.length})</h2>

      <Row>
        {reviews.map((r) => (
          <Col md={6} lg={4} key={r.id} className="mb-4">
            <Card className="review-item h-100">
              <Card.Body className="d-flex flex-column">
                <Link
                  to={`/movie/${r.movieId}`}
                  className="text-white text-decoration-none"
                >
                  <h5 className="mb-2">{r.movieTitle}</h5>
                </Link>

                <div className="mb-2">
                  <Badge bg="warning" text="dark">
                    {r.rating} / 10
                  </Badge>
                </div>

                <p className="flex-grow-1 mb-3 text-light">{r.comment}</p>

                <small className="text-muted mb-3">
                  {r.timestamp?.toDate?.().toLocaleDateString()}
                </small>

                <div className="mt-auto d-flex gap-2">
                  <Button size="sm" onClick={() => startEdit(r)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => confirmDelete(r.id)}
                  >
                    Delete
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* === EDIT MODAL === */}
      <Modal show={showEdit} onHide={() => setShowEdit(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Review</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Rating</Form.Label>
              <Form.Select
                value={editRating}
                onChange={(e) => setEditRating(e.target.value)}
              >
                {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Star{n > 1 ? "s" : ""}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group>
              <Form.Label>Comment</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={editComment}
                onChange={(e) => setEditComment(e.target.value)}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEdit(false)}>
            Cancel
          </Button>
          <Button className="btn-netflix" onClick={saveEdit}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* === DELETE MODAL === */}
      <Modal show={showDelete} onHide={() => setShowDelete(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete Review?</Modal.Title>
        </Modal.Header>
        <Modal.Body>This action cannot be undone.</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDelete(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={executeDelete}>
            Delete Permanently
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}