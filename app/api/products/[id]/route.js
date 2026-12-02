import { authorize } from "@/app/lib/auth";
import { cloudinary } from "@/app/lib/cloudinary";
import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";


// Finds the product and checks: seller owns it, or user is an admin
async function findManageableProduct(id, user) {
  const product = await prisma.product.findUnique({ where: { id: Number(id) } });

  if (!product) {
    return { error: NextResponse.json({ error: "Product not found" }, { status: 404 }) };
  }

  const isOwner = product.sellerId === user.id;
  if (!isOwner && user.role !== "ADMIN") {
    return { error: NextResponse.json({ error: "You can only manage your own products" }, { status: 403 }) };
  }

  return { product };
}

// GET: public
export async function GET(request, { params }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id: Number(id) },
    include: { seller: { select: { id: true, name: true } } },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json(product);
}

// PATCH: owner seller or admin
export async function PATCH(request, { params }) {
  const { user, error } = await authorize("SELLER", "ADMIN");
  if (error) return error;

  const { id } = await params;
  const { error: accessError } = await findManageableProduct(id, user);
  if (accessError) return accessError;

  const body = await request.json();

  // Whitelist: sellerId can never be changed
  const data = {};
  if (body.name) data.name = body.name;
  if (body.description !== undefined) data.description = body.description;
  if (Number.isInteger(body.price) && body.price > 0) data.price = body.price;
  if (Number.isInteger(body.stock) && body.stock >= 0) data.stock = body.stock;

  const updated = await prisma.product.update({ where: { id: Number(id) }, data });
  return NextResponse.json(updated);
}


// DELETE: owner seller or admin
export async function DELETE(request, { params }) {
  const { user, error } = await authorize("SELLER", "ADMIN");
  if (error) return error;

  const { id } = await params;
  const { product, error: accessError } = await findManageableProduct(id, user);
  if (accessError) return accessError;

  // Remove the image from Cloudinary too, so we don't leave orphan files
  if (product.imagePublicId) {
    await cloudinary.uploader.destroy(product.imagePublicId);
  }

  await prisma.product.delete({ where: { id: Number(id) } });
  return NextResponse.json({ message: "Product deleted" });
}