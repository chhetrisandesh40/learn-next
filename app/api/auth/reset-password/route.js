import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/app/lib/prisma";
import { hashCode } from "@/app/lib/otp";

export async function POST(request) {
  const { token, password } = await request.json();

  if (typeof token !== "string" || !token || typeof password !== "string" || password.length < 8) {
    return NextResponse.json({ error: "A valid token and a password of at least 8 characters are required" }, { status: 400 });
  }

  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashCode(token) },
  });

  if (!record || record.expiresAt < new Date()) {
    return NextResponse.json({ error: "This reset link is invalid or has expired" }, { status: 400 });
  }

  const hashed = await bcrypt.hash(password, 10);

  await prisma.$transaction([
    // Receiving the email proves they own it, so mark it verified too
    prisma.user.update({ where: { id: record.userId }, data: { password: hashed, emailVerified: true } }),
    // Delete ALL tokens for this user → the link works only once
    prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } }),
  ]);

  return NextResponse.json({ message: "Password updated. You can now log in." });
}