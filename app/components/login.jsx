"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import useAuth from "../hooks/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const user = await login(form);
      // Send each role to its own home
      if (user.role === "ADMIN") router.push("/admin");
      else if (user.role === "SELLER") router.push("/seller");
      else router.push("/");
    } catch (err) {
      if (err.data?.needsVerification) {
        router.push(`/verify-email?email=${encodeURIComponent(err.data.email)}`);
        return;
      }
      setError(err.message);
    }
    
  }

  return (
    <main style={{ maxWidth: 400, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Log in</h1>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8 }}>
        <input type="email" placeholder="Email" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder="Password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button type="submit">Log in</button>
        {error && <p style={{ color: "red" }}>{error}</p>}
        
      </form>
      <p><Link href="/forgot-password" className="text-blue-600">Forgot password?</Link></p>
      <p>No account? <Link href="/signup">Sign up</Link></p>
    </main>
  );
}