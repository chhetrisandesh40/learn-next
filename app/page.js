"use client";

import Navbar from "./components/Navbar";
import ProductImage from "./components/ProductImage";
import useProducts from "./hooks/useProducts";
import useCart from "./hooks/useCart";
export default function Home() {
  const { products, loading, error } = useProducts();
  const { items, addToCart } = useCart();

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl p-6">
        <h1 className="mb-4 text-2xl font-bold">Products</h1>
        {error && <p className="text-red-600">{error}</p>}
        {loading && <p>Loading...</p>}

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => {
            const inCart = items.find((i) => i.productId === p.id)?.quantity ?? 0;
            const soldOut = p.stock === 0;
            const maxedOut = inCart >= p.stock;

            return (
              <div key={p.id} className="rounded-lg border p-3">
                <ProductImage src={p.imageUrl} alt={p.name} />
                <h3 className="mt-2 font-semibold">{p.name}</h3>
                <p>Rs. {p.price}</p>
                <p className="text-xs text-gray-500">by {p.seller.name} · {p.stock} left</p>
                <button
                  disabled={maxedOut}
                  onClick={() => addToCart(p)}
                  className="mt-2 w-full rounded bg-blue-600 p-2 text-white disabled:bg-gray-300"
                >
                  {soldOut ? "Out of stock" : maxedOut ? "Max in cart" : "Add to cart"}
                  {inCart > 0 && !maxedOut ? ` (${inCart} in cart)` : ""}
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}