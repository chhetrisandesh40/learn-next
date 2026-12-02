import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/app/lib/prisma";
import { createSession } from "@/app/lib/auth";
import { sendVerificationOtp } from "@/app/lib/otp";

export async function POST(request) {
  const body = await request.json();
  const email = String(body.email || "").trim().toLowerCase();
  const { password } = body;

  if (!email || !password) {
    return NextResponse.json({ error: "email and password are required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user && (await bcrypt.compare(password, user.password));

  if (!user || !valid) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  // Password is correct, but is the email verified?
  if (!user.emailVerified) {
    try {
      await sendVerificationOtp(user);
    } catch (err) {
      console.error(err);
    }
    return NextResponse.json(
      { error: "Please verify your email first. We've sent you a new code.", needsVerification: true, email: user.email },
      { status: 403 }
    );
  }

  await createSession(user.id);
  return NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role });
}