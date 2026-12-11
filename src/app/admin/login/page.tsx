"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import "../admin.css";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function login(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to sign in.");
      window.location.assign("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <nav className="nav">
        <Link className="brand" href="/">
          <span className="brand-mark">SX</span>
          <span>Secure<span>Xpress</span></span>
        </Link>
        <Link className="admin-link" href="/">Public Tracking</Link>
      </nav>
      <form className="login-card" onSubmit={login}>
        <span className="brand-mark">SX</span>
        <p className="eyebrow">SECURE ACCESS</p>
        <h1>Admin sign in</h1>
        <p className="login-description">Enter your administrator password to continue.</p>
        <label htmlFor="admin-password">Password</label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="create-button" disabled={submitting}>
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
