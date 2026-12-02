"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";

export default function RoleGuard({ roles, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  const allowed = user && roles.includes(user.role);

  useEffect(() => {
    if (!loading && !allowed) router.push(user ? "/" : "/login");
  }, [loading, allowed, user, router]);

  if (loading || !allowed) return <p>Loading...</p>;
  return children;
}