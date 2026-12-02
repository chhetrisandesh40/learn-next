"use client";

import Link from "next/link";
import Navbar from "../components/Navbar";
import ProductImage from "../components/ProductImage";
import useCart from "../hooks/useCart";
import { useState } from "react";
import useAuth from "../hooks/useAuth";
import useCheckout from "../hooks/useCheckOut";

export default function CartPage() {
  const { items, hydrated, updateQuantity, removeFromCart, clearCart, totalItems, totalPrice } = useCart();

  const { user } = useAuth();
  const { checkout, processing } = useCheckout();
  const [error, setError] = useState("");

  async function handlePay() {
    setError("");
    try {
      await checkout(items);
    } catch (err) {
      setError(err.message);
    }
  }
  // Wait until the saved cart is loaded, so we don't flash "Your cart is empty"
  if (!hydrated) {
    return (
      <>
        <Navbar />
        <p className="p-6">Loading cart...</p>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl p-6">
        <h1 className="mb-4 text-2xl font-bold">Your cart</h1>

        {items.length === 0 ? (
          <p>
            Your cart is empty. <Link href="/" className="text-blue-600">Browse products</Link>
          </p>
        ) : (
          <>
            <ul className="grid gap-3">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3 rounded border p-3">
                  <ProductImage src={item.imageUrl} alt={item.name} sizes="80px" className="w-20 shrink-0" />

                  <div className="flex-1">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-600">Rs. {item.price} each</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button className="rounded border px-2"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}>−</button>
                    <span>{item.quantity}</span>
                    <button className="rounded border px-2"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                  </div>

                  <p className="w-24 text-right">Rs. {item.price * item.quantity}</p>
                  <button className="text-red-600" onClick={() => removeFromCart(item.productId)}>Remove</button>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center justify-between">
              <button className="text-sm text-gray-600 underline" onClick={clearCart}>Clear cart</button>
              <div className="text-right">
                <p>{totalItems} item(s)</p>
                <p className="text-xl font-bold">Total: Rs. {totalPrice}</p>
              </div>
            </div>

           {user ? (
              <button
                onClick={handlePay}
                disabled={processing}
                className="mt-4 w-full rounded bg-green-600 p-3 text-white disabled:opacity-60"
              >
                {processing ? "Redirecting to eSewa..." : `Pay Rs. ${totalPrice} with eSewa`}
              </button>
            ) : (
              <Link href="/login" className="mt-4 block rounded bg-gray-800 p-3 text-center text-white">
                Log in to checkout
              </Link>
            )}
            {error && <p className="mt-2 text-red-600">{error}</p>}
          </>
        )}
      </main>
    </>
  );
}