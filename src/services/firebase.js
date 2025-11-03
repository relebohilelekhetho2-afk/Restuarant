// src/services/firebase.js
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

import firebaseConfig from "../firebaseConfig.js";   // <-- default import

// -------------------------------------------------
// 1. Initialise **once**
// -------------------------------------------------
const app = initializeApp(firebaseConfig);

// -------------------------------------------------
// 2. Services (depend on `app`)
// -------------------------------------------------
export const auth = getAuth(app);
export const db   = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// -------------------------------------------------
// 3. Helper functions (depend on `auth`)
// -------------------------------------------------
export const signInWithGoogle = async () => {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    if (err.code === "auth/popup-blocked" || err.code === "auth/popup-closed-by-user") {
      await signInWithRedirect(auth, googleProvider);
    } else {
      throw err;
    }
  }
};

export const handleRedirectResult = async () => {
  try {
    await getRedirectResult(auth);
  } catch (err) {
    console.error("Redirect error:", err);
  }
};

export const signUpWithEmail = async (email, password, displayName) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName });
  return cred.user;
};

export const loginWithEmail = async (email, password) => {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
};

export const logout = () => signOut(auth);

export { onAuthStateChanged };