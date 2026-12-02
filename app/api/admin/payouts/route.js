import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { authorize } from "@/app/lib/auth";

// GET: how much do we owe each seller?
export async function GET() {
  const { error } = await authorize("ADMIN");
  if (error) return error;

  const groups = await prisma.orderItem.groupBy({
    by: ["sellerId"],
    where: { payoutStatus: "PENDING", order: { status: "PAID" } },
    _sum: { sellerAmount: true },
  });

  const sellers = await prisma.user.findMany({
    where: { id: { in: groups.map((g) => g.sellerId) } },
    select: { id: true, name: true, email: true },
  });

  const payouts = groups.map((g) => ({
    ...sellers.find((s) => s.id === g.sellerId),
    amount: g._sum.sellerAmount,
  }));

  return NextResponse.json(payouts);
}

// POST: mark everything owed to one seller as paid out
export async function POST(request) {
  const { error } = await authorize("ADMIN");
  if (error) return error;

  const { sellerId } = await request.json();
  if (!Number.isInteger(sellerId)) {
    return NextResponse.json({ error: "sellerId is required" }, { status: 400 });
  }

  const result = await prisma.orderItem.updateMany({
    where: { sellerId, payoutStatus: "PENDING", order: { status: "PAID" } },
    data: { payoutStatus: "PAID" },
  });

  return NextResponse.json({ updated: result.count });
}