// src/components/Navbar.js
import { useState, useEffect } from "react";
import { Navbar, Nav, Button, Container } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { auth, logout } from "../services/firebase";
import { onAuthStateChanged } from "firebase/auth";

export default function AppNavbar() {
  const [user, setUser] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();

  // Listen to auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsub;
  }, []);

  // Toggle dark mode
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  }, [darkMode]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <Navbar
      expand="lg"
      className="navbar-custom shadow-sm"
      variant={darkMode ? "dark" : "light"}
    >
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold text-primary">
          ReviewHub
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="navbar-nav" />

        <Navbar.Collapse id="navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/" className="nav-link-custom">
              Home
            </Nav.Link>

            {/* ONLY SHOW WHEN LOGGED IN */}
            {user && (
              <Nav.Link as={Link} to="/my-reviews" className="nav-link-custom">
                My Reviews
              </Nav.Link>
            )}
          </Nav>

          <Nav>
            {/* Dark Mode Toggle */}
            <Button
              variant={darkMode ? "outline-light" : "outline-secondary"}
              size="sm"
              onClick={() => setDarkMode(!darkMode)}
              className="me-2"
            >
              {darkMode ? "Light" : "Dark"}
            </Button>

            {/* User Auth */}
            {user ? (
              <>
                <Nav.Link disabled className="text-success fw-bold">
                  {user.displayName || user.email}
                </Nav.Link>
                <Button variant="outline-danger" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login" className="nav-link-custom">
                  Login
                </Nav.Link>
                <Nav.Link as={Link} to="/signup" className="nav-link-custom">
                  Sign Up
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}