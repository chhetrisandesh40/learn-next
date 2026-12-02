"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";

export default function VerifyEmailForm({ email }) {
  const router = useRouter();
  const { verifyEmail, resendOtp } = useAuth();

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [cooldown, setCooldown] = useState(60); // a code was just sent

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    try {
      const user = await verifyEmail(email, code);
      router.push(user.role === "SELLER" ? "/seller" : "/");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleResend() {
    setError("");
    try {
      await resendOtp(email);
      setInfo("If the account needs verification, a new code is on its way.");
      setCooldown(60);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-bold">Verify your email</h1>
      <p className="mt-2 text-gray-600">
        We sent a 6-digit code to <strong>{email}</strong>. It expires in 10 minutes.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          className="rounded border p-3 text-center text-2xl tracking-[0.5em]"
        />
        <button type="submit" disabled={code.length !== 6}
          className="rounded bg-blue-600 p-2 text-white disabled:opacity-50">
          Verify
        </button>
      </form>

      {error && <p className="mt-3 text-red-600">{error}</p>}
      {info && <p className="mt-3 text-green-700">{info}</p>}

      <button onClick={handleResend} disabled={cooldown > 0}
        className="mt-4 text-sm text-blue-600 disabled:text-gray-400">
        {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
      </button>
    </main>
  );
}