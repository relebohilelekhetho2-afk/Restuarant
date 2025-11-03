// src/pages/Auth.js
import { Container, Button, Alert, Spinner } from "react-bootstrap";
import { signInWithGoogle, auth } from "../services/firebase";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

export default function Auth() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate("/");
      }
    });
    return unsub;
  }, [navigate]);

  const handleGoogleSignIn = async () => {
    if (loading) return; // Prevent double click
    setLoading(true);
    setError("");

    try {
      await signInWithGoogle();
    } catch (err) {
      console.error("Auth error:", err);

      if (err.code === "auth/popup-blocked") {
        setError("Popup blocked. Please allow popups and try again.");
      } else if (err.code === "auth/cancelled-popup-request") {
        // Ignore — user clicked too fast
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="my-5 text-center">
      <h2>Login to ReviewHub</h2>

      <Button
        onClick={handleGoogleSignIn}
        variant="outline-primary"
        size="lg"
        disabled={loading}
        className="d-flex align-items-center justify-content-center gap-2 mx-auto"
      >
        {loading ? (
          <>
            <Spinner animation="border" size="sm" />
            Signing in...
          </>
        ) : (
          <>
            Continue with Google
          </>
        )}
      </Button>

      {error && (
        <Alert variant="warning" className="mt-3">
          {error}
        </Alert>
      )}

      <Alert variant="info" className="mt-3">
        <strong>Tip:</strong> If popup is blocked, try clicking once and allow popups for this site.
      </Alert>
    </Container>
  );
}