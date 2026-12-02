"use client";

import Link from "next/link";
import RoleGuard from "../components/RoleGuard";
import useOrders from "../hooks/useOrders";

const BADGE = {
  PAID: "bg-green-100 text-green-800",
  PENDING: "bg-yellow-100 text-yellow-800",
  CANCELLED: "bg-gray-200 text-gray-700",
};

function MyOrders() {
  const { orders, loading, error } = useOrders();

  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/" className="text-blue-600">← Home</Link>
      <h1 className="mt-2 text-2xl font-bold">My orders</h1>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && orders.length === 0 && <p>You haven't ordered anything yet.</p>}

      <div className="mt-4 grid gap-4">
        {orders.map((o) => (
          <div key={o.id} className="rounded border p-4">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Order #{o.id}</p>
              <span className={`rounded px-2 py-0.5 text-xs ${BADGE[o.status]}`}>{o.status}</span>
            </div>
            <p className="text-sm text-gray-500">{new Date(o.createdAt).toLocaleString()}</p>
            <ul className="mt-2 list-disc pl-5">
              {o.items.map((i) => (
                <li key={i.id}>{i.quantity} × {i.name} (Rs. {i.price} each)</li>
              ))}
            </ul>
            <p className="mt-2 text-right font-bold">Total: Rs. {o.total}</p>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function OrdersPage() {
  return (
    <RoleGuard roles={["USER", "SELLER", "ADMIN"]}>
      <MyOrders />
    </RoleGuard>
  );
}