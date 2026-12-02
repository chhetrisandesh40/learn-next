"use client";

import { useState } from "react";
import Link from "next/link";
import RoleGuard from "../components/RoleGuard";
import ProductImage from "../components/ProductImage";
import useAuth from "../hooks/useAuth";
import useProducts from "../hooks/useProducts";

import useUpload from "../hooks/useUpload";
import Image from "next/image";
import SellerSales from "../components/SellerSales";

const emptyForm = { name: "", description: "", price: "", stock: "" };

function SellerDashboard() {
  const { user } = useAuth();
  const { products, createProduct, deleteProduct } = useProducts();
  
  const { uploadImage, uploading } = useUpload();

  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  const myProducts = products.filter((p) => p.seller.id === user.id);

  function handleFileChange(e) {
    const selected = e.target.files[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected)); // instant local preview
  }

  async function handleCreate(e) {
    e.preventDefault();
    const formElement = e.currentTarget;
    setError("");

    try {
      // 1. Upload the image first (if one was chosen)
      const image = file ? await uploadImage(file) : {};

      // 2. Create the product with the image URL
      await createProduct({
        name: form.name,
        description: form.description,
        price: Number(form.price),
        stock: Number(form.stock),
        imageUrl: image.url,
        imagePublicId: image.publicId,
      });

      setForm(emptyForm);
      setFile(null);
      setPreview("");
      formElement.reset(); // clears the file input
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this product?")) return;
    try {
      await deleteProduct(id);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/" className="text-blue-600">← Home</Link>
      <h1 className="mt-2 text-2xl font-bold">Seller dashboard</h1>

      <h2 className="mt-6 text-lg font-semibold">Add a product</h2>
      <form onSubmit={handleCreate} className="mt-2 grid gap-2">
        <input className="rounded border p-2" placeholder="Name" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="rounded border p-2" placeholder="Description" value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input className="rounded border p-2" type="number" placeholder="Price (Rs.)" value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })} />
        <input className="rounded border p-2" type="number" placeholder="Stock" value={form.stock}
          onChange={(e) => setForm({ ...form, stock: e.target.value })} />

        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFileChange} />

        {preview && (
          // Plain <img> on purpose: next/image can't optimize a local blob: preview
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Preview" className="h-40 w-40 rounded object-cover" />
        )}

        <button type="submit" disabled={uploading}
          className="rounded bg-blue-600 p-2 text-white disabled:opacity-50">
          {uploading ? "Uploading image..." : "Add product"}
        </button>
        {error && <p className="text-red-600">{error}</p>}
      </form>

      <h2 className="mt-8 text-lg font-semibold">My products</h2>
      {myProducts.length === 0 && <p>No products yet.</p>}
      <ul className="mt-2 grid gap-3">
        {myProducts.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded border p-2">
            <ProductImage src={p.imageUrl} alt={p.name} sizes="64px" className="w-16 shrink-0" />
            <div className="flex-1">
              <p className="font-medium">{p.name}</p>
              <p className="text-sm text-gray-600">Rs. {p.price} · stock {p.stock}</p>
            </div>
            <button onClick={() => handleDelete(p.id)} className="text-red-600">Delete</button>
          </li>
        ))}
      </ul>

     <SellerSales />
      
    </main>
  );
}

export default function SellerPage() {
  return (
    <RoleGuard roles={["SELLER"]}>
      <SellerDashboard />
    </RoleGuard>
  );
}