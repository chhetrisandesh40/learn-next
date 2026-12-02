import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";


const APP_URL = process.env.APP_URL;

// eSewa sends the buyer here when they cancel or the payment fails
export async function GET(request) {
  const uuid = request.nextUrl.searchParams.get("uuid");

  const order = uuid
    ? await prisma.order.findUnique({
        where: { transactionUuid: uuid },
        include: { items: true },
      })
    : null;

  if (!order) return NextResponse.redirect(new URL("/payment/failure", APP_URL));

  // Release the reserved stock (only if still unpaid)
  

  return NextResponse.redirect(new URL(`/payment/failure?order=${order.id}`, APP_URL));
}