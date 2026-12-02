"use client";

import useSellerSales from "../hooks/useSalerSales";

function Card({ label, value, highlight }) {
  return (
    <div className={`rounded border p-3 ${highlight ? "border-green-500 bg-green-50" : ""}`}>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-lg font-bold">Rs. {value}</p>
    </div>
  );
}

export default function SellerSales() {
  const { items, summary, loading, error } = useSellerSales();

  if (loading) return <p>Loading sales...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold">Payments received</h2>

      <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card label="Total sales" value={summary.gross} />
        <Card label="Platform fee (10%)" value={summary.commission} />
        <Card label="Awaiting payout" value={summary.awaitingPayout} highlight />
        <Card label="Paid out to you" value={summary.paidOut} />
      </div>

      {items.length === 0 ? (
        <p className="mt-4">No paid orders yet.</p>
      ) : (
        <table className="mt-4 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="p-2">Date</th>
              <th className="p-2">Order</th>
              <th className="p-2">Buyer</th>
              <th className="p-2">Item</th>
              <th className="p-2">You earn</th>
              <th className="p-2">Payout</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className="border-b">
                <td className="p-2">{new Date(i.order.paidAt).toLocaleDateString()}</td>
                <td className="p-2">#{i.order.id}</td>
                <td className="p-2">{i.order.user.name}</td>
                <td className="p-2">{i.quantity} × {i.name}</td>
                <td className="p-2">Rs. {i.sellerAmount}</td>
                <td className="p-2">
                  <span className={`rounded px-2 py-0.5 text-xs ${
                    i.payoutStatus === "PAID" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                  }`}>
                    {i.payoutStatus === "PAID" ? "Paid out" : "Awaiting payout"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}