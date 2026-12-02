import Link from "next/link";

import ClearCart from "@/app/components/ClearCart";
import { getCurrentUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";

export default async function PaymentSuccessPage({ searchParams }) {
  const { order: orderId } = await searchParams;
  const user = await getCurrentUser();

  // Only show the order to the person who owns it, and only if really PAID
  const order =
    user && orderId
      ? await prisma.order.findFirst({
          where: { id: Number(orderId), userId: user.id, status: "PAID" },
          include: { items: true },
        })
      : null;

  if (!order) {
    return (
      <main className="mx-auto max-w-xl p-6">
        <h1 className="text-2xl font-bold">We couldn't find a paid order</h1>
        <Link href="/orders" className="text-blue-600">View my orders</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl p-6">
      <ClearCart />
      <h1 className="text-2xl font-bold text-green-700">✅ Payment successful</h1>
      <p className="mt-2">Order #{order.id} · eSewa ref: {order.esewaRefCode}</p>

      <ul className="mt-4 divide-y rounded border">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between p-3">
            <span>{item.quantity} × {item.name}</span>
            <span>Rs. {item.price * item.quantity}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-right text-lg font-bold">Total paid: Rs. {order.total}</p>

      <div className="mt-6 flex gap-4">
        <Link href="/orders" className="text-blue-600">My orders</Link>
        <Link href="/" className="text-blue-600">Keep shopping</Link>
      </div>
    </main>
  );
}