// src/Login.jsx
import React, { useState } from "react";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  getAuth,
} from "firebase/auth";
import { app } from "./firebase"; // adjust path if needed
import { Input } from "@/components/ui/input"; // keep if alias exists; otherwise "./components/ui/input"
import { Button } from "@/components/ui/button";
import "./registration.css"; // same folder style

export default function Login() {
  const auth = getAuth(app);
  const googleProvider = new GoogleAuthProvider();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // redirect to app root
      window.location.href = "/";
    } catch (err) {
      setErrorMsg("Invalid email or password");
    }
  };

  const handleGoogleLogin = async () => {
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
        <h2 className="reg-title">Welcome Back</h2>
        <p className="reg-subtitle">Log in to continue designing</p>

        <form className="reg-form" onSubmit={handleLogin}>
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
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="reg-input"
            required
          />

          {errorMsg && <p className="reg-error">{errorMsg}</p>}

          <div style={{ display: "flex", gap: 8 }}>
            <Button className="reg-btn" type="submit">
              Log In
            </Button>
            <Button className="reg-google" variant="outline" type="button" onClick={handleGoogleLogin}>
              Continue with Google
            </Button>
          </div>
        </form>

        <p className="reg-footer">
          Don't have an account?{" "}
          <a href="/register" className="reg-link">
            Create one
          </a>
        </p>
      </div>
    </div>
  );
}
