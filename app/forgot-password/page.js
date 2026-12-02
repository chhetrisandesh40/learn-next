"use client";

import { useState } from "react";
import Link from "next/link";
import usePasswordReset from "../hooks/usePasswordReset";
export default function ForgotPasswordPage() {
  const { forgotPassword } = usePasswordReset();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const data = await forgotPassword(email);
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-bold">Forgot password</h1>

      {message ? (
        <p className="mt-4 rounded bg-green-50 p-3 text-green-800">{message}</p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
          <input type="email" required placeholder="Your email" value={email}
            onChange={(e) => setEmail(e.target.value)} className="rounded border p-2" />
          <button type="submit" disabled={sending}
            className="rounded bg-blue-600 p-2 text-white disabled:opacity-50">
            {sending ? "Sending..." : "Send reset link"}
          </button>
          {error && <p className="text-red-600">{error}</p>}
        </form>
      )}

      <p className="mt-4"><Link href="/login" className="text-blue-600">Back to login</Link></p>
    </main>
  );
}