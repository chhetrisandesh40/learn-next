import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { authorize } from "@/app/lib/auth";

// GET: my own orders
export async function GET() {
  const { user, error } = await authorize(); // any logged-in role
  if (error) return error;

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { product: { select: { name: true, price: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(orders);
}

