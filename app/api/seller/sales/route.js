import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { authorize } from "@/app/lib/auth";

export async function GET() {
  const { user, error } = await authorize("SELLER");
  if (error) return error;

  // Only lines from orders that were really PAID
  const items = await prisma.orderItem.findMany({
    where: { sellerId: user.id, order: { status: "PAID" } },
    include: {
      order: {
        select: {
          id: true,
          paidAt: true,
          esewaRefCode: true,
          user: { select: { name: true } },
        },
      },
    },
    orderBy: { order: { paidAt: "desc" } },
  });

  const summary = items.reduce(
    (acc, i) => {
      acc.gross += i.price * i.quantity;
      acc.commission += i.commission;
      acc.earnings += i.sellerAmount;
      if (i.payoutStatus === "PAID") acc.paidOut += i.sellerAmount;
      else acc.awaitingPayout += i.sellerAmount;
      return acc;
    },
    { gross: 0, commission: 0, earnings: 0, awaitingPayout: 0, paidOut: 0 }
  );

  return NextResponse.json({ items, summary });
}