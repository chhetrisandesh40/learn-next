import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { authorize } from "@/app/lib/auth";
// GET: orders that contain MY products
export async function GET() {
  const { user, error } = await authorize("SELLER");
  if (error) return error;

  const orders = await prisma.order.findMany({
    where: { product: { sellerId: user.id } },
    include: {
      product: { select: { name: true } },
      user: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(orders);
}