import { NextResponse } from "next/server";
import { prisma } from "./prisma";

export const MINUTE = 60 * 1000;
export const HOUR = 60 * MINUTE;

// Who is calling? (the proxy or host puts the real address in this header)
export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

// Count one hit for `key`. Returns whether it is still allowed.
export async function rateLimit({ key, limit, windowMs }) {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);

  // 1. If the old window has ended, start a new one.
  //    The "resetAt < now" condition makes this a no-op for a live window.
  await prisma.rateLimit.updateMany({
    where: { key, resetAt: { lt: now } },
    data: { count: 0, resetAt },
  });

  // 2. Add one hit in a SINGLE atomic database step (create the row if it is new).
  //    Never "read count, then write count + 1": two parallel requests would both read the same value.
  const row = await prisma.rateLimit.upsert({
    where: { key },
    create: { key, count: 1, resetAt },
    update: { count: { increment: 1 } },
  });

  // 3. Occasionally sweep expired rows so the table doesn't grow forever
  if (Math.random() < 0.01) {
    prisma.rateLimit.deleteMany({ where: { resetAt: { lt: now } } }).catch(() => {});
  }

  return {
    allowed: row.count <= limit,
    retryAfter: Math.max(1, Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000)),
  };
}

// Standard "slow down" response: HTTP 429 + Retry-After header
export function tooManyRequests(retryAfterSeconds) {
  const minutes = Math.ceil(retryAfterSeconds / 60);

  return NextResponse.json(
    {
      error: `Too many requests. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      retryAfter: retryAfterSeconds,
    },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } }
  );
}