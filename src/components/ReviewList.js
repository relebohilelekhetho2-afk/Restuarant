// src/components/ReviewList.js
import { useState } from "react";
import {
  Card,
  Button,
  Modal,
  Form,
  Alert,
  Badge,
} from "react-bootstrap";
import { auth, db } from "../services/firebase";
import {
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

export default function ReviewList({ reviews, movieId, onUpdate }) {
  const [editingId, setEditingId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const currentUserId = auth.currentUser?.uid;

  // === EDIT ===
  const startEdit = (review) => {
    setEditingId(review.id);
    setEditRating(review.rating);
    setEditComment(review.comment);
    setShowEditModal(true);
    setError("");
  };

  const saveEdit = async () => {
    if (!editComment.trim()) {
      setError("Comment is required");
      return;
    }
    setSaving(true);
    try {
      const ref = doc(db, "movies", movieId, "reviews", editingId);
      await updateDoc(ref, {
        rating: Number(editRating),
        comment: editComment.trim(),
        timestamp: serverTimestamp(),
      });
      setShowEditModal(false);
      onUpdate?.();
    } catch (err) {
      setError("Failed to update");
    } finally {
      setSaving(false);
    }
  };

  // === DELETE ===
  const confirmDelete = (reviewId) => {
    setDeletingId(reviewId);
    setShowDeleteModal(true);
  };

  const executeDelete = async () => {
    try {
      await deleteDoc(doc(db, "movies", movieId, "reviews", deletingId));
      setShowDeleteModal(false);
      onUpdate?.();
    } catch (err) {
      alert("Failed to delete");
    }
  };

  return (
    <>
      {/* Reviews */}
      {reviews.map((r) => (
        <Card key={r.id} className="mb-3 shadow-sm border-0">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-start">
              <div className="flex-grow-1">
                <h6 className="fw-bold text-primary mb-1">{r.userName}</h6>
                <div className="mb-2">
                  <Badge bg="warning" text="dark">
                    {r.rating} / 10
                  </Badge>
                </div>
                <p className="mb-2 text-dark">{r.comment}</p>
                <small className="text-muted">
                  {r.timestamp?.toDate?.().toLocaleDateString()}
                </small>
              </div>

              {/* Edit/Delete Buttons */}
              {currentUserId === r.userId && (
                <div className="d-flex gap-1">
                  <Button
                    size="sm"
                    variant="outline-primary"
                    onClick={() => startEdit(r)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline-danger"
                    onClick={() => confirmDelete(r.id)}
                  >
                    Delete
                  </Button>
                </div>
              )}
            </div>
          </Card.Body>
        </Card>
      ))}

      {/* === EDIT MODAL === */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Your Review</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Rating</Form.Label>
              <Form.Select
                value={editRating}
                onChange={(e) => setEditRating(e.target.value)}
                disabled={saving}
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
                disabled={saving}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" onClick={saveEdit} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* === DELETE CONFIRM MODAL === */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete Review?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>This action cannot be undone.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={executeDelete}>
            Delete Permanently
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}