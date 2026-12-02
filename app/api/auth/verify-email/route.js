import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { createSession } from "@/app/lib/auth";
import { hashCode, safeEqual, MAX_ATTEMPTS } from "@/app/lib/otp";

function fail(message = "Invalid or expired code") {
  return NextResponse.json({ error: message }, { status: 400 });
}

export async function POST(request) {
  const body = await request.json();
  const email = String(body.email || "").trim().toLowerCase();
  const code = String(body.code || "").trim();

  if (!email || !/^\d{6}$/.test(code)) return fail();

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.emailVerified) return fail();

  // Count this attempt FIRST, then check. Parallel guesses can't sneak past the limit.
  const otp = await prisma.emailOtp
    .update({ where: { userId: user.id }, data: { attempts: { increment: 1 } } })
    .catch(() => null);

  if (!otp) return fail("No active code. Please request a new one.");
  if (otp.attempts > MAX_ATTEMPTS) return fail("Too many attempts. Please request a new code.");
  if (otp.expiresAt < new Date()) return fail("This code has expired. Please request a new one.");
  if (!safeEqual(hashCode(code), otp.codeHash)) return fail();

  // Correct: verify the account and delete the code (single use)
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { emailVerified: true } }),
    prisma.emailOtp.delete({ where: { id: otp.id } }),
  ]);

  await createSession(user.id); // NOW they are logged in
  return NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role });
}