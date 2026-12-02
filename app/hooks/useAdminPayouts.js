"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "../lib/api";

export default function useAdminPayouts() {
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setPayouts(await api("/api/admin/payouts"));
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function markPaid(sellerId) {
    await api("/api/admin/payouts", { method: "POST", body: { sellerId } });
    await load();
  }

  return { payouts, loading, error, markPaid };
}