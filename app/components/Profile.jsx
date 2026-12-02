"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";



export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [form, setForm] = useState({ name: "", email: "" });
  const [message, setMessage] = useState("");

  // GET: load my profile
  useEffect(() => {
    async function load() {
      const res = await fetch("/api/users/me");
      if (!res.ok) return router.push("/login"); // not logged in
      const data = await res.json();
      setUser(data);
      setForm({ name: data.name, email: data.email });
    }
    load();
  }, [router]);

  // PATCH: update name and email
  async function handleUpdate(e) {
    e.preventDefault();
    const res = await fetch("/api/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();

    if (!res.ok) return setMessage(data.error);
    setUser(data);
    setMessage("Profile updated");
  }

  // DELETE: delete my account
  async function handleDelete() {
    if (!confirm("Delete your account permanently?")) return;
    await fetch("/api/users/me", { method: "DELETE" });
    router.push("/signup");
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  if (!user) return <p>Loading...</p>;

  return (
    <main style={{ maxWidth: 400, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Welcome, {user.name}</h1>
      <p>Role: <strong>{user.role}</strong></p>

      <h2>Edit profile</h2>
      <form onSubmit={handleUpdate} style={{ display: "grid", gap: 8 }}>
        <input value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input type="email" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <button type="submit">Save changes</button>
      </form>
      {message && <p>{message}</p>}

      <hr />
      <button onClick={handleLogout}>Log out</button>{" "}
      <button onClick={handleDelete} style={{ color: "red" }}>Delete account</button>
    </main>
  );
}