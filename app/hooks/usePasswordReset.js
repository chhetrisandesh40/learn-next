"use client";

import { api } from "../lib/api";
export default function usePasswordReset() {
  async function forgotPassword(email) {
    return api("/api/auth/forgot-password", { method: "POST", body: { email } });
  }

  async function resetPassword(token, password) {
    return api("/api/auth/reset-password", { method: "POST", body: { token, password } });
  }

  return { forgotPassword, resetPassword };
}