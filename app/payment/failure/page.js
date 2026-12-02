import Link from "next/link";

const REASONS = {
  invalid: "We couldn't verify the payment response.",
  unconfirmed: "We couldn't confirm your payment with eSewa. If money was deducted, please contact support with your order number.",
};

export default async function PaymentFailurePage({ searchParams }) {
  const { order, reason } = await searchParams;

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-bold text-red-700">❌ Payment not completed</h1>
      {order && <p className="mt-2">Order #{order}</p>}
      <p className="mt-2 text-gray-700">
        {REASONS[reason] ?? "The payment was cancelled or failed. You have not been charged."}
      </p>
      <p className="mt-2 text-gray-700">Your cart is still saved.</p>
      <Link href="/cart" className="mt-4 inline-block text-blue-600">Back to cart</Link>
    </main>
  );
}