"use client";

import { useState } from "react";
import Link from "next/link";
import RoleGuard from "../components/RoleGuard";
import useAuth from "../hooks/useAuth";
import useAdminUsers from "../hooks/useAdminUsers";
import AdminPayouts from "../components/AdminPayouts";

function AdminPanel() {
  const { user: me } = useAuth();
  const { users, loading, error, changeRole, deleteUser } = useAdminUsers();
  const [message, setMessage] = useState("");

  async function handleRoleChange(id, role) {
    try {
      await changeRole(id, role);
      setMessage("Role updated");
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this user and all their data?")) return;
    try {
      await deleteUser(id);
      setMessage("User deleted");
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <main style={{ maxWidth: 800, margin: "40px auto", fontFamily: "sans-serif" }}>
      <Link href="/">← Home</Link>
      <h1>Admin panel</h1>
      {message && <p>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {loading && <p>Loading...</p>}

      <table border="1" cellPadding="8" style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>
                <select value={u.role} disabled={u.id === me.id}
                  onChange={(e) => handleRoleChange(u.id, e.target.value)}>
                  <option value="USER">USER</option>
                  <option value="SELLER">SELLER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </td>
              <td>
                <button disabled={u.id === me.id} onClick={() => handleDelete(u.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <AdminPayouts/>
    </main>
  );
}

export default function AdminPage() {
  return (
    <RoleGuard roles={["ADMIN"]}>
      <AdminPanel />
    </RoleGuard>
  );
}