"use client";

import { useState } from "react";
import useAdminPayouts from "../hooks/useAdminPayouts";

export default function AdminPayouts() {
  const { payouts, loading, error, markPaid } = useAdminPayouts();
  const [message, setMessage] = useState("");

  async function handlePay(seller) {
    if (!confirm(`Confirm you have sent Rs. ${seller.amount} to ${seller.name}?`)) return;
    try {
      await markPaid(seller.id);
      setMessage(`Marked Rs. ${seller.amount} as paid out to ${seller.name}`);
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold">Seller payouts</h2>
      {message && <p className="text-sm">{message}</p>}
      {error && <p className="text-red-600">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && payouts.length === 0 && <p>Nothing owed to sellers right now.</p>}

      <ul className="mt-2 grid gap-2">
        {payouts.map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded border p-3">
            <span>{p.name} ({p.email})</span>
            <span className="flex items-center gap-3">
              <strong>Rs. {p.amount}</strong>
              <button onClick={() => handlePay(p)} className="rounded bg-blue-600 px-3 py-1 text-white">
                Mark as paid out
              </button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}