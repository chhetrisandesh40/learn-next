import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { prisma } from "@/app/lib/prisma";
import { authorize } from "@/app/lib/auth";
import { buildPaymentForm } from "@/app/lib/esewa";
const COMMISSION_RATE = 0.1; // platform keeps 10%

class CheckoutError extends Error {}

export async function POST(request) {
  const { user, error } = await authorize();
  if (error) return error;

  const { items } = await request.json();

  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
  }
  for (const item of items) {
    if (!Number.isInteger(item.productId) || !Number.isInteger(item.quantity) || item.quantity < 1) {
      return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
    }
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: items.map((i) => i.productId) } },
      });

      let total = 0;
      const orderItems = [];

      for (const { productId, quantity } of items) {
        const product = products.find((p) => p.id === productId);


        if (!product) throw new CheckoutError("A product in your cart no longer exists");
        if (product.sellerId === user.id) throw new CheckoutError("You can't buy your own product");

        // Reserve stock atomically: only succeeds if enough stock is left
        const reserved = await tx.product.updateMany({
          where: { id: productId, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (reserved.count === 0) {
          throw new CheckoutError(`Not enough stock for ${product.name}`);
        }

        // Price comes from the DATABASE, never from the cart
        const lineTotal = product.price * quantity;
        const commission = Math.round(lineTotal * COMMISSION_RATE);

        total += lineTotal;
        orderItems.push({
          productId,
          sellerId: product.sellerId,
          name: product.name,
          price: product.price,
          quantity,
          commission,
          sellerAmount: lineTotal - commission,
        });
      }

      return tx.order.create({
        data: {
          userId: user.id,
          transactionUuid: `ORD-${randomUUID()}`, // new UUID for every attempt
          total,
          items: { create: orderItems },
        },
      });
    });

    const form = buildPaymentForm({ total: order.total, transactionUuid: order.transactionUuid });
    return NextResponse.json({ orderId: order.id, ...form }, { status: 201 });
  } catch (err) {
    if (err instanceof CheckoutError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}