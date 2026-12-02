"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "../lib/api";

export default function useAdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setUsers(await api("/api/admin/users"));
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

  async function changeRole(id, role) {
    await api(`/api/admin/users/${id}`, { method: "PATCH", body: { role } });
    await load();
  }

  async function deleteUser(id) {
    await api(`/api/admin/users/${id}`, { method: "DELETE" });
    await load();
  }

  return { users, loading, error, changeRole, deleteUser };
}