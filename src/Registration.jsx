// src/Registration.jsx
import React, { useState } from "react";
import {
  getAuth,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { app } from "./firebase"; // adjust path
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import "./Registration.css";

export default function Registration() {
  const auth = getAuth(app);
  const googleProvider = new GoogleAuthProvider();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSignUp = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match");
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      window.location.href = "/login";
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      window.location.href = "/";
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="reg-container">
      <div className="reg-card">
        <h2 className="reg-title">Create Account</h2>
        <p className="reg-subtitle">Sign up to get started</p>

        <form className="reg-form" onSubmit={handleSignUp}>
          <Input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="reg-input"
            required
          />

          <Input
            type="password"
            placeholder="Create Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="reg-input"
            required
          />

          <Input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="reg-input"
            required
          />

          {errorMsg && <p className="reg-error">{errorMsg}</p>}

          <div style={{ display: "flex", gap: 8 }}>
            <Button className="reg-btn" type="submit">
              Sign Up
            </Button>

            <Button className="reg-google" variant="outline" type="button" onClick={handleGoogleSignup}>
              Continue with Google
            </Button>
          </div>
        </form>

        <p className="reg-footer">
          Already have an account?{" "}
          <a href="/login" className="reg-link">
            Log in
          </a>
        </p>
      </div>
    </div>
  );
}
