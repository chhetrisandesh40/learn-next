"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "../lib/api";

export default function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setUser(await api("/api/users/me"));
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function signup(form) {
    return api("/api/auth/signup", { method: "POST", body: form });
  }

  async function login(form) {
    const data = await api("/api/auth/login", { method: "POST", body: form });
    setUser(data);
    return data;
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  async function updateProfile(form) {
    const data = await api("/api/users/me", { method: "PATCH", body: form });
    setUser(data);
    return data;
  }

  async function deleteAccount() {
    await api("/api/users/me", { method: "DELETE" });
    setUser(null);
  }

  async function verifyEmail(email, code) {
    const data = await api("/api/auth/verify-email", { method: "POST", body: { email, code } });
    setUser(data);
    return data;
  }

  async function resendOtp(email) {
    return api("/api/auth/resend-otp", { method: "POST", body: { email } });
  }

  return { user, loading, signup, login, logout, updateProfile, deleteAccount, verifyEmail, resendOtp };
}