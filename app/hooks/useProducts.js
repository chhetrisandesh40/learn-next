"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "../lib/api";

export default function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setProducts(await api("/api/products"));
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

  // Mutations throw on failure, so the page can show the message
  async function createProduct(data) {
    await api("/api/products", { method: "POST", body: data });
    await load();
  }

  async function updateProduct(id, data) {
    await api(`/api/products/${id}`, { method: "PATCH", body: data });
    await load();
  }

  async function deleteProduct(id) {
    await api(`/api/products/${id}`, { method: "DELETE" });
    await load();
  }

  // Buying changes stock, so it lives here and refreshes the list
  async function buyProduct(productId, quantity) {
    await api("/api/orders", { method: "POST", body: { productId, quantity } });
    await load();
  }

  return { products, loading, error, createProduct, updateProduct, deleteProduct, buyProduct };
}