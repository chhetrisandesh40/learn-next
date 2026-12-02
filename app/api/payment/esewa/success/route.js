import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import {
  decodeCallback,
  verifyCallbackSignature,
  checkStatus,
  parseAmount,
} from "@/app/lib/esewa";

const APP_URL = process.env.APP_URL;

function go(path) {
  return NextResponse.redirect(new URL(path, APP_URL));
}

// eSewa sends the buyer's browser here after payment: GET ?data=<base64>
export async function GET(request) {
  const data = request.nextUrl.searchParams.get("data");
  const payload = data ? decodeCallback(data) : null;

  // 1. Is the message really from eSewa? (signature)
  if (!payload || !verifyCallbackSignature(payload)) {
    return go("/payment/failure?reason=invalid");
  }

  // 2. Do we know this transaction?
  const order = await prisma.order.findUnique({
    where: { transactionUuid: payload.transaction_uuid },
  });
  if (!order) return go("/payment/failure?reason=invalid");

  // 3. Already processed? (user refreshed the page) → just show the result
  if (order.status === "PAID") return go(`/payment/success?order=${order.id}`);
  if (order.status !== "PENDING") return go(`/payment/failure?order=${order.id}`);

  // 4. Does what eSewa says match OUR records?
  const completeInCallback = payload.status === "COMPLETE";
  const amountMatches = parseAmount(payload.total_amount) === order.total;

  // 5. Ask eSewa directly, server to server. Don't trust the redirect alone
  const remote = await checkStatus({
    total: order.total,
    transactionUuid: order.transactionUuid,
  });
  const confirmed = remote?.status === "COMPLETE";

  if (!completeInCallback || !amountMatches || !confirmed) {
    return go(`/payment/failure?order=${order.id}&reason=unconfirmed`);
  }

  // 6. All good → mark paid. updateMany + status filter = safe even if hit twice
  await prisma.order.updateMany({
    where: { id: order.id, status: "PENDING" },
    data: {
      status: "PAID",
      paidAt: new Date(),
      esewaRefCode: payload.transaction_code,
    },
  });

  return go(`/payment/success?order=${order.id}`);
}