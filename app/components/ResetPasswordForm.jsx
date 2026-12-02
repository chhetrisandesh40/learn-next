"use client";

import { useState } from "react";
import Link from "next/link";
import usePasswordReset from "../hooks/usePasswordReset";
export default function ResetPasswordForm({ token }) {
  const { resetPassword } = usePasswordReset();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password !== confirm) return setError("Passwords don't match");

    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err.message);
    }
  }

  if (done) {
    return (
      <main className="mx-auto max-w-sm p-6">
        <p className="rounded bg-green-50 p-3 text-green-800">Password updated.</p>
        <Link href="/login" className="mt-4 inline-block text-blue-600">Log in</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-bold">Choose a new password</h1>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
        <input type="password" placeholder="New password (min 8)" value={password}
          onChange={(e) => setPassword(e.target.value)} className="rounded border p-2" />
        <input type="password" placeholder="Confirm password" value={confirm}
          onChange={(e) => setConfirm(e.target.value)} className="rounded border p-2" />
        <button type="submit" className="rounded bg-blue-600 p-2 text-white">Update password</button>
        {error && (
          <p className="text-red-600">
            {error}{" "}
            <Link href="/forgot-password" className="underline">Request a new link</Link>
          </p>
        )}
      </form>
    </main>
  );
}