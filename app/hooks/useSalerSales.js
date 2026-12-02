"use client";

import { useState, useEffect } from "react";
import { api } from "../lib/api";

export default function useSellerSales() {
  const [sales, setSales] = useState({ items: [], summary: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setSales(await api("/api/seller/sales"));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return { ...sales, loading, error };
}