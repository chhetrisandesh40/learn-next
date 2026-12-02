"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";
import useCart from "../hooks/useCart";

export default function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { totalItems } = useCart();

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <nav className="flex items-center gap-4 border-b px-6 py-3">
      <Link href="/" className="flex-1 text-lg font-bold">My Marketplace</Link>

      <Link href="/cart" className="relative">
        🛒 Cart
        {totalItems > 0 && (
          <span className="ml-1 rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">
            {totalItems}
          </span>
        )}
      </Link>

      {user ? (
        <>
          <span className="text-sm text-gray-600">{user.name} ({user.role})</span>
          <Link href="/orders">My orders</Link>
          {user.role === "SELLER" && <Link href="/seller">Seller dashboard</Link>}
          {user.role === "ADMIN" && <Link href="/admin">Admin panel</Link>}
          <Link href="/profile">Profile</Link>
          <button onClick={handleLogout}>Log out</button>
        </>
      ) : (
        <>
          <Link href="/login">Log in</Link>
          <Link href="/signup">Sign up</Link>
        </>
      )}
    </nav>
  );
}