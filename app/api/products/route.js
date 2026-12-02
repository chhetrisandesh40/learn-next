import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { authorize } from "@/app/lib/auth";

// GET: anyone, even guests
export async function GET() {
  const products = await prisma.product.findMany({
    include: { seller: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(products);
}


// POST: SELLER only
export async function POST(request) {
  const { user, error } = await authorize("SELLER");
  if (error) return error;

  const { name, description, price, stock, imageUrl, imagePublicId } = await request.json();

  if (!name || !Number.isInteger(price) || price <= 0) {
    return NextResponse.json({ error: "name and a positive integer price are required" }, { status: 400 });
  }

  // The client sends the image URL back to us, so make sure it really is OUR Cloudinary
  const cloudPrefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`;
  if (imageUrl && !imageUrl.startsWith(cloudPrefix)) {
    return NextResponse.json({ error: "Invalid image URL" }, { status: 400 });
  }

  const product = await prisma.product.create({
    data: {
      name,
      description,
      price,
      stock: Number.isInteger(stock) ? stock : 0,
      imageUrl: imageUrl || null,
      imagePublicId: imagePublicId || null,
      sellerId: user.id,
    },
  });

  return NextResponse.json(product, { status: 201 });
}